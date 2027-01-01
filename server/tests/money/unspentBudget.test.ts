import { Types } from 'mongoose';
import { describe, expect, it } from 'vitest';

import { IBudget } from '../../src/models/Budget';
import { ICategory } from '../../src/models/Category';
import { estimateUnspentBudget } from '../../src/services/transactions/estimateUnspentBudget';
import { ITransactionPopulated } from '../../src/types/Transaction';
import { creditCard, expense } from '../balance/fixtures';

const createCategory = (name: string, overrides: Partial<ICategory> = {}) =>
  ({ _id: new Types.ObjectId().toString(), name, type: 'Expense', ...overrides }) as ICategory;

const food = createCategory('Food');
const fun = createCategory('Fun');
const home = createCategory('Home');
const inHome = (name: string) =>
  createCategory(name, { parentId: new Types.ObjectId(home._id) });
const rent = inHome('Rent');
const power = inHome('Power');
const furniture = inHome('Furniture');
const categories = [food, fun, home, rent, power, furniture];

const budget = (category: ICategory, shekels: number, month = '2026-11') => {
  const [year, monthNumber] = month.split('-').map(Number);

  return {
    categoryId: new Types.ObjectId(category._id),
    year,
    month: monthNumber - 1,
    limit: shekels * 100,
  } as IBudget;
};

const spend = (
  category: ICategory,
  shekels: number,
  isoDay = '2026-11-12',
  overrides: Partial<ITransactionPopulated> = {}
) => expense(shekels, isoDay, { category, ...overrides });

const estimate = (
  budgets: IBudget[],
  transactions: ITransactionPopulated[],
  month = '2026-11'
) => {
  const { amount, categories: left } = estimateUnspentBudget(month, {
    budgets,
    transactions,
    categories,
  });

  return { total: amount / 100, left: left.map(item => `${item.name} ${item.amount / 100}`) };
};

describe('what is left in the budgets of a month', () => {
  it('is the limit minus what was spent, the largest first', () => {
    expect(
      estimate([budget(food, 1000), budget(fun, 900)], [spend(food, 300), spend(food, 100.5)])
    ).toEqual({ total: 1499.5, left: ['Fun 900', 'Food 599.5'] });
  });

  it('counts scheduled and waiting rows as spent, so nothing is expected twice', () => {
    const scheduled = spend(food, 200, '2026-11-28', { isVirtual: true });
    const waiting = spend(food, 50, '2026-11-20', { isAwaitingApproval: true });

    expect(estimate([budget(food, 1000)], [scheduled, waiting]).total).toBe(750);
  });

  it('adds nothing for a budget that was used up or passed', () => {
    expect(
      estimate(
        [budget(food, 100), budget(fun, 200)],
        [spend(food, 100), spend(fun, 350)]
      )
    ).toEqual({ total: 0, left: [] });
  });

  it('follows the card cycle when deciding which month a purchase belongs to', () => {
    const onCard = { paymentMethod: creditCard(10) };

    expect(
      estimate([budget(food, 1000)], [
        spend(food, 100, '2026-12-09', onCard),
        spend(food, 400, '2026-11-09', onCard),
      ]).total
    ).toBe(900);
  });

  it('ignores spending without a budget and budgets that are not for expenses', () => {
    const goal = createCategory('Trip', { type: 'Savings' });
    const { amount } = estimateUnspentBudget('2026-11', {
      budgets: [budget(goal, 500)],
      transactions: [spend(food, 80)],
      categories: [...categories, goal],
    });

    expect(amount).toBe(0);
  });
});

describe('what is left in an umbrella', () => {
  it('is one budget for all of its subs, as on the budgets page', () => {
    expect(
      estimate([budget(rent, 4000), budget(power, 300)], [spend(rent, 4000), spend(power, 120)])
    ).toEqual({ total: 180, left: ['Home 180'] });
  });

  it('is lowered by a sub that passed its budget and by general spending', () => {
    expect(
      estimate(
        [budget(rent, 4000), budget(power, 300)],
        [spend(rent, 3000), spend(power, 400), spend(home, 50)]
      ).total
    ).toBe(850);
  });

  it('does not count a sub that has no budget', () => {
    expect(estimate([budget(rent, 4000)], [spend(furniture, 900)]).total).toBe(4000);
  });
});

describe('a month that has no budgets', () => {
  const november = [budget(food, 1000), budget(fun, 200)];

  it('is expected to look like the last month that has them', () => {
    expect(estimate(november, [spend(food, 600)], '2027-01').total).toBe(1200);
  });

  it('is not used once the month has budgets of its own', () => {
    expect(estimate([...november, budget(food, 700, '2026-12')], [], '2026-12').total).toBe(700);
    expect(estimate([...november, budget(food, 700, '2026-12')], [], '2027-02').total).toBe(700);
  });

  it('never borrows from a later month', () => {
    expect(estimate(november, [], '2026-10').total).toBe(0);
  });
});
