import { describe, expect, it } from 'vitest';

import { buildYearWrapProfile, YearWrapEntry } from '../yearWrap';

const AS_OF = '2026-12-26';

const expense = (day: string, extra: Partial<YearWrapEntry> = {}): YearWrapEntry => ({
  day,
  type: 'Expense',
  isRecurring: false,
  isImported: false,
  ...extra,
});

const onDays = (months: number[], days: number[], extra: Partial<YearWrapEntry> = {}) =>
  months.flatMap(month =>
    days.map(day =>
      expense(`2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`, extra)
    )
  );

const profileOf = (entries: YearWrapEntry[]) => buildYearWrapProfile(entries, 2026, AS_OF);

const ALL_YEAR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

describe('buildYearWrapProfile', () => {
  it.each([
    ['nothing at all', [], 'empty'],
    ['a single transaction', onDays([3], [1]), 'tooLittle'],
    ['many entries typed for one day', Array(30).fill(expense('2026-03-01')), 'tooLittle'],
    ['only fixed bills', onDays(ALL_YEAR, [1, 10], { isRecurring: true }), 'bills'],
    ['two busy months', onDays([11, 12], [1, 3, 5, 7, 9, 11, 13]), 'short'],
    ['once a month in bulk', Array(4).fill(onDays(ALL_YEAR, [2])).flat(), 'monthly'],
    ['once a week', onDays(ALL_YEAR, [1, 8, 15, 22]), 'weekly'],
    ['most days', onDays(ALL_YEAR, [1, 3, 5, 7, 9, 11, 13, 15]), 'daily'],
  ])('%s', (_who, entries, kind) => {
    expect(profileOf(entries).kind).toBe(kind);
  });

  it('keeps a monthly tracker monthly when bills add more days', () => {
    const entries = [
      ...Array(4).fill(onDays(ALL_YEAR, [2])).flat(),
      ...onDays(ALL_YEAR, [5, 10, 15], { isRecurring: true }),
    ];

    expect(profileOf(entries).kind).toBe('monthly');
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
    const entries = [
      expense('2025-12-31'),
      expense('2026-12-31'),
      expense('2026-03-01', { type: 'Transfer' }),
      expense('2026-03-02', { isAwaitingApproval: true }),
      expense('2026-03-03', { isBalancingEntry: true }),
    ];

    expect(profileOf(entries).kind).toBe('empty');
  });

  it('flags a late start, a gap and a silent ending', () => {
    const profile = profileOf(onDays([7, 10], [1]));

    expect(profile).toMatchObject({ joinedMidYear: true, hasLongGap: true, isQuietLately: false });
    expect(profileOf(onDays([2], [1])).isQuietLately).toBe(true);
  });
});
