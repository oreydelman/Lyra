import { describe, expect, it } from 'vitest';

import { buildYearWrapProfile, YearWrapEntry } from '../yearWrap/profile';

const AS_OF = '2026-12-26';
const ALL_YEAR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const expense = (day: string, extra: Partial<YearWrapEntry> = {}): YearWrapEntry => ({
  day,
  type: 'Expense',
  isImported: false,
  ...extra,
});

const onDays = (months: number[], days: number[], extra: Partial<YearWrapEntry> = {}) =>
  months.flatMap((month) =>
    days.map((day) =>
      expense(`2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`, extra)
    )
  );

const profileOf = (entries: YearWrapEntry[]) => buildYearWrapProfile(entries, 2026, AS_OF);

describe('buildYearWrapProfile', () => {
  it.each([
    ['nothing at all', [], 'empty'],
    ['a single transaction', onDays([3], [1]), 'notEnough'],
    ['many entries typed for one day', Array(30).fill(expense('2026-03-01')), 'notEnough'],
    ['only fixed bills', onDays(ALL_YEAR, [1, 10], { isRecurring: true }), 'notEnough'],
    ['two busy months', onDays([11, 12], [1, 3, 5, 7, 9, 11, 13]), 'short'],
    ['a few purchases every month', onDays(ALL_YEAR, [2, 12]), 'full'],
  ])('%s', (_who, entries, kind) => {
    expect(profileOf(entries).kind).toBe(kind);
  });

  it('does not let recurring bills hide that someone left', () => {
    const bills = onDays(ALL_YEAR, [1], { isRecurring: true });

    expect(profileOf(bills).isQuietLately).toBe(true);
    expect(profileOf([...bills, ...onDays([2, 6], [3])])).toMatchObject({
      isQuietLately: true,
      hasLongGap: true,
    });
  });

  it('ignores other years, the future, transfers and entries nobody made', () => {
    const profile = profileOf([
      expense('2025-12-31'),
      expense('2026-12-27'),
      expense('2026-02-01', { type: 'Transfer' }),
      expense('2026-02-02', { isAwaitingApproval: true }),
      expense('2026-02-03', { isBalancingEntry: true }),
    ]);

    expect(profile).toMatchObject({ kind: 'empty', everydayExpenses: 0, spendingDays: 0 });
  });

  it('tells who joined mid-year, imported a file and has regular income', () => {
    const income = onDays([9, 10, 11], [1], { type: 'Income' });

    expect(profileOf([...onDays([9, 10, 11], [4], { isImported: true }), ...income])).toMatchObject(
      {
        joinedMidYear: true,
        hasImport: true,
        hasRegularIncome: true,
      }
    );
  });
});
