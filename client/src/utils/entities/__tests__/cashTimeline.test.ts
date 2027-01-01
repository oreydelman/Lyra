import { describe, expect, it } from 'vitest';

import { CashTimelineDto, TimelineUnspentBudgetDto } from '@/types/CashTimeline';
import {
  buildBalanceSteps,
  findLowestPoint,
  getBalanceBounds,
  getBalanceStatus,
  getTimelineLastDay,
  groupEntriesByMonth,
  listMonthStarts,
  selectTimelineRange,
} from '@/utils/entities/cashTimeline';

const TODAY = '2026-12-31';

// The rows after today as [date, amount], with the balance worked out like the server does.
const buildTimeline = (currentBalance: number, rows: [string, number][]): CashTimelineDto => {
  let balance = currentBalance;

  return {
    today: TODAY,
    currentBalance,
    entries: rows.map(([date, amount], index): TimelineUnspentBudgetDto => {
      balance += amount;

      return {
        kind: 'unspentBudget',
        id: String(index),
        date,
        amount,
        balance,
        budgetMonth: '2026-12',
        unspentBudget: { amount, categories: [] },
      };
    }),
  };
};

describe('the months on screen', () => {
  it.each([
    [1, '2026-12-31'],
    [2, '2027-01-31'],
    [3, '2027-02-28'],
    [6, '2027-05-31'],
  ])('ends %i months with %s', (monthCount, lastDay) => {
    expect(getTimelineLastDay(TODAY, monthCount)).toBe(lastDay);
  });

  it('keeps the last day and drops what comes after it', () => {
    const timeline = buildTimeline(100, [
      ['2027-01-31', -1],
      ['2027-02-01', -1],
    ]);

    expect(selectTimelineRange(timeline, 2).entries.map(({ date }) => date)).toEqual([
      '2027-01-31',
    ]);
    expect(selectTimelineRange(timeline, 3).entries).toHaveLength(2);
  });

  it('are grouped in order', () => {
    const { entries } = buildTimeline(100, [
      ['2026-12-31', -1],
      ['2027-01-05', -1],
      ['2027-01-20', -1],
    ]);

    expect(groupEntriesByMonth(entries).map(month => [month.month, month.entries.length])).toEqual([
      ['2026-12', 1],
      ['2027-01', 2],
    ]);
  });
});

describe('the month starts under the graph', () => {
  it('are every first of the month after today', () => {
    expect(listMonthStarts('2026-12-31', '2027-02-28')).toEqual(['2027-01-01', '2027-02-01']);
    expect(listMonthStarts('2027-01-07', '2027-02-28')).toEqual(['2027-02-01']);
  });
});

describe('the bounds of the graph', () => {
  const steps = [{ date: TODAY, balance: 1000 }];

  it('always include zero and the overdraft limit', () => {
    expect(getBalanceBounds(steps)).toEqual([-70, 1070]);
    expect(getBalanceBounds(steps, 1000)).toEqual([-1140, 1140]);
  });

  it('have a height even when every balance is zero', () => {
    expect(getBalanceBounds([{ date: TODAY, balance: 0 }], 0)).toEqual([-1, 1]);
  });
});

describe('balance status', () => {
  it.each([
    [0, undefined, 'positive'],
    [-0.01, undefined, 'belowZero'],
    [-99_999, null, 'belowZero'],
    [-5000, 5000, 'belowZero'],
    [-5000.01, 5000, 'pastLimit'],
    [-0.01, 0, 'pastLimit'],
    [10, 5000, 'positive'],
  ] as const)('of %d with a limit of %s is %s', (balance, limit, status) => {
    expect(getBalanceStatus(balance, limit)).toBe(status);
  });
});

describe('the lowest point', () => {
  it('is the lowest balance after any row, not only at the end of a day', () => {
    const timeline = buildTimeline(1000, [
      ['2027-01-10', -1500],
      ['2027-01-10', 9000],
      ['2027-01-15', -100],
    ]);

    expect(findLowestPoint(timeline)).toEqual({ date: '2027-01-10', balance: -500 });
  });

  it('is today when nothing takes the balance lower', () => {
    expect(findLowestPoint(buildTimeline(1000, [['2027-01-10', 50]]))).toEqual({
      date: TODAY,
      balance: 1000,
    });
  });

  it('is the first day when the balance gets that low twice', () => {
    const timeline = buildTimeline(100, [
      ['2027-01-02', -50],
      ['2027-01-03', 50],
      ['2027-01-04', -50],
    ]);

    expect(findLowestPoint(timeline).date).toBe('2027-01-02');
  });
});

describe('the steps of the graph', () => {
  const summarize = (timeline: CashTimelineDto) =>
    buildBalanceSteps(selectTimelineRange(timeline, 2)).map(
      ({ date, balance, moment }) => `${date} ${balance} ${moment}`
    );

  it('go from today to the last day', () => {
    expect(summarize(buildTimeline(100, [['2027-01-10', -30]]))).toEqual([
      '2026-12-31 100 now',
      '2027-01-10 70 endOfDay',
      '2027-01-31 70 endOfDay',
    ]);
  });

  it('show how low a day gets before its income arrives', () => {
    const timeline = buildTimeline(100, [
      ['2027-01-10', -30],
      ['2027-01-10', -90],
      ['2027-01-10', 500],
      ['2027-01-10', 40],
    ]);

    expect(summarize(timeline)).toEqual([
      '2026-12-31 100 now',
      '2027-01-10 -20 afterCharges',
      '2027-01-10 520 endOfDay',
      '2027-01-31 520 endOfDay',
    ]);
  });

  it('do not repeat the last day', () => {
    expect(summarize(buildTimeline(100, [['2027-01-31', -30]]))).toEqual([
      '2026-12-31 100 now',
      '2027-01-31 70 endOfDay',
    ]);
  });

  it('are a flat line when nothing is expected', () => {
    expect(summarize(buildTimeline(100, []))).toEqual([
      '2026-12-31 100 now',
      '2027-01-31 100 endOfDay',
    ]);
  });
});
