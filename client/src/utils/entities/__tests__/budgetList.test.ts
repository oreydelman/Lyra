import { describe, expect, it } from 'vitest';

import { BudgetDto } from '@/types/Budget';
import { CategoryDto } from '@/types/Category';
import { CATEGORIES, makeBudget, makeCategory } from '@/utils/entities/__tests__/categoryFixtures';
import {
  buildBudgetList,
  countBudgetRows,
  isUmbrellaItem,
  transformAndSortCategoriesWithBudgets,
  UmbrellaBudgetItem,
} from '@/utils/entities/budget';

const listBudgets = (
  spent: Record<string, number>,
  budgets: BudgetDto[],
  categories: CategoryDto[] = CATEGORIES
) =>
  buildBudgetList({
    categories,
    spentMap: new Map(Object.entries(spent)),
    budgets,
    getName: ({ name }) => name,
    generalName: 'general',
  });

const getLisa = (spent: Record<string, number>, budgets: BudgetDto[]) =>
  listBudgets(spent, budgets).find(({ id }) => id === 'lisa') as UmbrellaBudgetItem;

describe('the budgets list', () => {
  it('stays the same for someone without subs', () => {
    const flat = [makeCategory('a'), makeCategory('b'), makeCategory('no-budget')];
    const spent = { a: 10, b: 90, 'no-budget': 500 };
    const budgets = [makeBudget('a', 100), makeBudget('b', 100)];

    expect(listBudgets(spent, budgets, flat)).toEqual(
      transformAndSortCategoriesWithBudgets(flat, new Map(Object.entries(spent)), budgets)
    );
  });

  it('adds the budgets of the subs, and lets the general part reduce what is left', () => {
    const lisa = getLisa({ lisa: 50, 'lisa-dates': 300, 'lisa-gifts': 100 }, [
      makeBudget('lisa-dates', 800),
      makeBudget('lisa-gifts', 200),
    ]);

    expect(lisa).toMatchObject({ limit: 1000, spent: 450, left: 550, percent: 45, outside: null });
    expect(lisa.subs.map(({ name }) => name)).toEqual(['gifts', 'dates', 'general']);
  });

  it('keeps a sub without a budget outside the sum and names it', () => {
    const lisa = getLisa({ 'lisa-dates': 300, 'lisa-gifts': 100 }, [makeBudget('lisa-dates', 800)]);

    expect(lisa).toMatchObject({
      limit: 800,
      spent: 300,
      left: 500,
      outside: { spent: 100, names: ['gifts'] },
    });
  });

  it('warns about an overspent sub only while the umbrella itself is within its budget', () => {
    const budgets = [makeBudget('lisa-dates', 100), makeBudget('lisa-gifts', 500)];

    expect(getLisa({ 'lisa-dates': 150 }, budgets).overspentNames).toEqual(['dates']);
    expect(getLisa({ 'lisa-dates': 900 }, budgets).overspentNames).toEqual([]);
  });

  it('shows only what was spent when no sub has a budget, and puts it last', () => {
    const items = listBudgets({ regular: 1, 'lisa-dates': 300 }, [makeBudget('regular', 100)]);

    expect(items.map(({ id }) => id)).toEqual(['regular', 'lisa']);
    expect(items[1]).toMatchObject({ limit: null, left: null, spent: 300, outside: null });
  });

  it('leaves out an umbrella with neither a budget nor spending', () => {
    expect(listBudgets({}, [])).toEqual([]);
  });

  it('hides the general part when nothing is saved on it', () => {
    const lisa = getLisa({ 'lisa-dates': 1 }, [makeBudget('lisa-dates', 10)]);

    expect(lisa.subs.some(({ isGeneral }) => isGeneral)).toBe(false);
  });

  it('counts a month from before the umbrella with the budget it had then', () => {
    const lisa = getLisa({ lisa: 400 }, [makeBudget('lisa', 1500)]);

    expect(lisa).toMatchObject({ limit: 1500, spent: 400, left: 1100 });
  });

  it('tells umbrellas apart from regular categories', () => {
    const items = listBudgets({ regular: 1, lisa: 1 }, [makeBudget('regular', 100)]);

    expect(items.map(isUmbrellaItem)).toEqual([false, true]);
  });

  it('counts one row per umbrella for the loading state', () => {
    expect(
      countBudgetRows(CATEGORIES, [
        makeBudget('regular', 1),
        makeBudget('lisa-dates', 1),
        makeBudget('lisa-gifts', 1),
      ])
    ).toBe(2);
  });
});
