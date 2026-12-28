import { CategoryTrend } from '@lyra/shared';
import { describe, expect, it } from 'vitest';

import { TransactionDto } from '@/types/Transaction';
import { CATEGORIES } from '@/utils/entities/__tests__/categoryFixtures';
import { getTopSpendingCategories } from '@/utils/entities/category';
import { findTrend } from '@/utils/entities/categoryTrends';
import { getBudgetOverrun } from '@/utils/entities/monthlyReport';

const spend = (categoryId: string, amount: number) =>
  ({
    amount,
    category: CATEGORIES.find(({ _id }) => _id === categoryId),
  }) as TransactionDto;

describe('umbrellas in the reports', () => {
  it('adds the subs to their umbrella in the top categories', () => {
    const top = getTopSpendingCategories(
      [spend('regular', 70), spend('lisa-dates', 40), spend('lisa', 20), spend('lisa-gifts', 30)],
      CATEGORIES
    );

    expect(top.map(({ name, amount }) => [name, amount])).toEqual([
      ['lisa', 90],
      ['regular', 70],
    ]);
  });

  it('does not call an umbrella overspent because of a sub without a budget', () => {
    const report = { amount: 1200, budget: 1000 } as Parameters<typeof getBudgetOverrun>[0];

    expect(getBudgetOverrun(report)).toMatchObject({ overBy: 200 });
    expect(getBudgetOverrun({ ...report, outsideBudget: 300 })).toBeNull();
  });

  it('opens a sub under its umbrella, also from a link that names only the sub', () => {
    const dates = { categoryId: 'lisa-dates' } as CategoryTrend;
    const lisa = { categoryId: 'lisa', subs: [dates] } as unknown as CategoryTrend;

    expect(findTrend([lisa], 'lisa', null)).toEqual({ top: lisa, sub: undefined });
    expect(findTrend([lisa], 'lisa', 'lisa-dates')).toEqual({ top: lisa, sub: dates });
    expect(findTrend([lisa], 'lisa-dates', null)).toEqual({ top: lisa, sub: dates });
    expect(findTrend([lisa], 'gone', null)).toEqual({});
  });
});
