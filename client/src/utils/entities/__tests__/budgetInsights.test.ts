import { describe, expect, it } from 'vitest';

import { makeBudget, makeCategory } from '@/utils/entities/__tests__/categoryFixtures';
import { buildBudgetList, listUnbudgetedCategories } from '@/utils/entities/budget';
import { listBudgetInsights, MonthProgress } from '@/utils/entities/budgetInsights';

const MID_MONTH: MonthProgress = { day: 15, daysInMonth: 30 };

interface Scenario {
  spent: Record<string, number>;
  limits: Record<string, number>;
  counts?: Record<string, number>;
  progress?: MonthProgress | null;
}

const categories = [
  ...['a', 'b', 'c', 'd', 'e'].map(id => makeCategory(id)),
  makeCategory('food'),
  makeCategory('cafe', { parentId: 'food' }),
];

const listInsights = ({ spent, limits, counts = {}, progress = MID_MONTH }: Scenario) => {
  const spentMap = new Map(Object.entries(spent));
  const budgets = Object.entries(limits).map(([id, limit]) => makeBudget(id, limit));

  return listBudgetInsights({
    items: buildBudgetList({
      categories,
      spentMap,
      budgets,
      getName: ({ name }) => name,
      generalName: 'general',
    }),
    unbudgeted: listUnbudgetedCategories(categories, spentMap, budgets),
    getName: ({ name }) => name,
    transactionCounts: new Map(Object.entries(counts)),
    progress,
  }).map(({ kind, categoryId, amount }) => `${kind} ${categoryId} ${amount}`);
};

describe('what to pay attention to in the budgets', () => {
  it('shows one of each kind before a second of the same kind', () => {
    expect(
      listInsights({
        spent: { a: 150, b: 120, c: 80, d: 640 },
        limits: { a: 100, b: 100, c: 100 },
        counts: { c: 3 },
      })
    ).toEqual(['over a 50', 'fast c 20', 'unplanned d 640']);
  });

  it('fills the places that are left with the next most important', () => {
    expect(
      listInsights({
        spent: { a: 150, b: 120, c: 110, d: 105 },
        limits: { a: 100, b: 100, c: 100, d: 100 },
      })
    ).toEqual(['over a 50', 'over b 20', 'over c 10']);
  });

  it('points at the sub that went over and not at its umbrella', () => {
    expect(listInsights({ spent: { cafe: 130 }, limits: { cafe: 100 } })).toEqual(['over cafe 30']);
  });

  it('says nothing about a budget that was used exactly', () => {
    expect(listInsights({ spent: { a: 450 }, limits: { a: 450 }, counts: { a: 5 } })).toEqual([]);
  });

  it('does not call one big payment a fast pace', () => {
    expect(listInsights({ spent: { a: 90 }, limits: { a: 100 }, counts: { a: 1 } })).toEqual([]);
  });

  it('does not talk about pace in a month that is over', () => {
    expect(
      listInsights({ spent: { a: 90 }, limits: { a: 100 }, counts: { a: 5 }, progress: null })
    ).toEqual([]);
  });
});
