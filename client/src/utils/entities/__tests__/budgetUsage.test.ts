import { describe, expect, it } from 'vitest';

import { CATEGORIES, makeBudget, makeCategory } from '@/utils/entities/__tests__/categoryFixtures';
import { buildBudgetList, listUnbudgetedCategories } from '@/utils/entities/budget';
import { describeBudgetUsage, groupBudgets } from '@/utils/entities/budgetUsage';

describe('how much of a budget is used', () => {
  it.each([
    { spent: 410, limit: 350, status: 'over', left: -60 },
    { spent: 450, limit: 450, status: 'full', left: 0 },
    { spent: 0.1 + 0.2, limit: 0.3, status: 'full', left: 0 },
    { spent: 185, limit: 200, status: 'low', left: 15 },
    { spent: 479.9, limit: 600, status: 'fine', left: 120.1 },
    { spent: 0, limit: 600, status: 'fine', left: 600 },
  ])('$spent of $limit is $status with $left left', ({ spent, limit, status, left }) => {
    expect(describeBudgetUsage(spent, limit)).toMatchObject({ status, left });
  });

  it('splits the bar between the budget and what went over it', () => {
    expect(describeBudgetUsage(500, 400)).toMatchObject({ usedPercent: 80, overPercent: 20 });
  });
});

describe('the budgets page', () => {
  const categories = [makeCategory('over'), makeCategory('full'), makeCategory('fine')];

  it('puts a budget that was used exactly after the ones to watch', () => {
    const list = buildBudgetList({
      categories,
      spentMap: new Map([
        ['over', 120],
        ['full', 100],
        ['fine', 10],
      ]),
      budgets: categories.map(({ _id }) => makeBudget(_id, 100)),
      getName: ({ name }) => name,
      generalName: 'general',
    });

    expect(groupBudgets(list).budgeted.map(({ id }) => id)).toEqual(['over', 'fine', 'full']);
  });

  it('lists spending without a budget, biggest first, and leaves umbrellas to their own row', () => {
    const all = [...CATEGORIES, ...categories];
    const spentMap = new Map([
      ['over', 20],
      ['full', 50],
      ['lisa', 30],
      ['lisa-dates', 40],
    ]);

    expect(listUnbudgetedCategories(all, spentMap, []).map(({ category }) => category._id)).toEqual(
      ['full', 'over']
    );
    expect(
      listUnbudgetedCategories(all, spentMap, [makeBudget('full', 100)]).map(
        ({ category }) => category._id
      )
    ).toEqual(['over']);
  });
});
