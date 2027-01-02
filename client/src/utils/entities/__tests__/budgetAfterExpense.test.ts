import { describe, expect, it } from 'vitest';

import { BudgetDto } from '@/types/Budget';
import { TransactionDto } from '@/types/Transaction';
import { makeCategory } from '@/utils/entities/__tests__/categoryFixtures';
import { describeBudgetAfterExpense, listCategoriesInBudget } from '@/utils/entities/budgetAfterExpense';

const categories = [
  makeCategory('groceries'),
  makeCategory('car'),
  makeCategory('fuel', { parentId: 'car' }),
  makeCategory('parking', { parentId: 'car' }),
];

const budget = (categoryId: string, limit: number) => ({ categoryId, limit }) as BudgetDto;

const expense = (categoryId: string, amount: number) =>
  ({
    type: 'Expense',
    amount,
    category: categories.find(({ _id }) => _id === categoryId),
  }) as TransactionDto;

const describeAfter = (
  categoryId: string,
  amount: number,
  budgets: BudgetDto[],
  earlier: TransactionDto[] = []
) =>
  describeBudgetAfterExpense({
    categoryId,
    amount,
    categories,
    budgets,
    transactions: [...earlier, expense(categoryId, amount)],
    getName: ({ name }) => name,
  });

describe('describeBudgetAfterExpense', () => {
  it('says what is left, and what the ring showed before the expense', () => {
    const result = describeAfter('groceries', 55, [budget('groceries', 600)], [
      expense('groceries', 300),
    ]);

    expect(result?.name).toBe('groceries');
    expect(result?.before).toMatchObject({ status: 'fine', left: 300 });
    expect(result?.after).toMatchObject({ status: 'fine', left: 245 });
  });

  it('says by how much the expense went over', () => {
    const result = describeAfter('groceries', 55, [budget('groceries', 200)], [
      expense('groceries', 190),
    ]);

    expect(result?.after).toMatchObject({ status: 'over', left: -45 });
  });

  it('says nothing for a category with no budget', () => {
    expect(describeAfter('groceries', 55, [])).toBeNull();
  });

  it('speaks of the sub-category the expense is in, not of its umbrella', () => {
    const result = describeAfter('fuel', 40, [budget('fuel', 200), budget('parking', 100)]);

    expect(result).toMatchObject({ name: 'fuel', after: { left: 160 } });
  });

  it('says nothing for a sub-category with no budget, even when its umbrella has one', () => {
    expect(describeAfter('fuel', 40, [budget('parking', 100)])).toBeNull();
  });
});

describe('listCategoriesInBudget', () => {
  it('counts the subs toward their umbrella', () => {
    expect(listCategoriesInBudget(categories, 'car')).toEqual(['car', 'fuel', 'parking']);
    expect(listCategoriesInBudget(categories, 'fuel')).toEqual(['fuel']);
  });
});
