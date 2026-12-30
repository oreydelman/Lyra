import { describe, expect, it } from 'vitest';

import {
  buildWrap,
  FILE_WRAP_MINIMUM,
  ReadyWrap,
  WRAP_MINIMUM,
  WrapEntry,
  WrapScreen,
} from '../yearWrap';

const AS_OF = '2026-12-26';
const ALL_YEAR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const dayOf = (month: number, day: number, year = 2026) =>
  `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

const buy = (day: string, extra: Partial<WrapEntry> = {}): WrapEntry => ({
  day,
  type: 'Expense',
  amount: 50,
  name: 'Corner cafe',
  ...extra,
});

const wrapOf = (entries: WrapEntry[], minimum = WRAP_MINIMUM) =>
  buildWrap(entries, { asOf: AS_OF, minimum });

const readyWrapOf = (entries: WrapEntry[]): ReadyWrap => {
  const wrap = wrapOf(entries);

  if (wrap.kind !== 'ready') {
    throw new Error('Expected a ready wrap');
  }

  return wrap;
};

const kindsOf = (wrap: ReadyWrap) => wrap.screens.map((screen) => screen.kind);

const screenOf = <K extends WrapScreen['kind']>(entries: WrapEntry[], kind: K) =>
  readyWrapOf(entries).screens.find(
    (screen): screen is Extract<WrapScreen, { kind: K }> => screen.kind === kind
  );

const YEAR_OF_CARD_USE = ALL_YEAR.flatMap((month) => [
  buy(dayOf(month, 1), { name: 'Gym', amount: 180 }),
  buy(dayOf(month, 3), { name: 'Market', amount: 200 + month * 10 }),
  buy(dayOf(month, 9)),
  buy(dayOf(month, 9), { name: 'Pharmacy', amount: 20 + month * 9 }),
  buy(dayOf(month, 9), { name: 'Bakery', amount: 15 + month * 4 }),
  buy(dayOf(month, 16)),
  buy(dayOf(month, 24), { name: 'Market', amount: 90 }),
  buy(dayOf(month, 25)),
]);

describe('buildWrap: who gets what', () => {
  it.each([
    ['nothing', [], 0, false],
    ['one purchase', [buy(dayOf(3, 1))], 1, false],
    ['a whole year typed on one day', Array(40).fill(buy(dayOf(3, 1))), 40, false],
    [
      'only saved bills',
      ALL_YEAR.map((month) => buy(dayOf(month, 1), { isRecurring: true })),
      0,
      true,
    ],
  ])('%s is not enough', (_who, entries, purchases, hasRecurringBills) => {
    expect(wrapOf(entries)).toEqual({ kind: 'notEnough', purchases, hasRecurringBills });
  });

  it('gives a small file a wrap that the same number of entries in the app does not get', () => {
    const entries = [1, 2, 3, 4, 5].map((day) => buy(dayOf(6, day)));

    expect(wrapOf(entries).kind).toBe('notEnough');
    expect(wrapOf(entries, FILE_WRAP_MINIMUM).kind).toBe('ready');
  });

  it('tells a short story about one week, without weekday or month claims', () => {
    const week = [1, 2, 3, 4, 5, 6, 7].flatMap((day) => [buy(dayOf(6, day)), buy(dayOf(6, day))]);
    const wrap = readyWrapOf(week);

    expect(wrap.period).toEqual({ kind: 'week', from: '2026-06-01', to: '2026-06-07', year: 2026 });
    expect(kindsOf(wrap)).toEqual(['count', 'place']);
  });

  it('names a single month and leaves out months and repeating charges', () => {
    const month = [1, 4, 8, 11, 15, 18, 22, 25, 29].flatMap((day) => [
      buy(dayOf(6, day)),
      buy(dayOf(6, day), { name: 'Market' }),
    ]);
    const wrap = readyWrapOf(month);

    expect(wrap.period.kind).toBe('month');
    expect(kindsOf(wrap)).not.toContain('months');
    expect(kindsOf(wrap)).not.toContain('repeats');
  });

  it('tells the full story of a year', () => {
    const wrap = readyWrapOf(YEAR_OF_CARD_USE);

    expect(wrap.period).toMatchObject({ kind: 'year', year: 2026 });
    expect(kindsOf(wrap)).toEqual(['count', 'place', 'weekday', 'bigDay', 'months', 'repeats']);
  });

  it('makes no claims about days when a month is typed in one sitting', () => {
    const sittings = ALL_YEAR.flatMap((month) => Array(8).fill(buy(dayOf(month, 2))));

    expect(kindsOf(readyWrapOf(sittings))).toEqual(['count', 'place', 'months']);
  });

  it('gives the same wrap for the same entries in any order', () => {
    expect(wrapOf([...YEAR_OF_CARD_USE].reverse())).toEqual(wrapOf(YEAR_OF_CARD_USE));
  });
});

describe('buildWrap: what is counted', () => {
  it('leaves out income, refunds, transfers, the future and entries nobody made', () => {
    const wrap = readyWrapOf([
      ...YEAR_OF_CARD_USE,
      buy(dayOf(5, 5), { type: 'Income' }),
      buy(dayOf(5, 5), { type: 'Transfer' }),
      buy(dayOf(5, 5), { amount: 0 }),
      buy(dayOf(5, 5), { isAwaitingApproval: true }),
      buy(dayOf(5, 5), { isBalancingEntry: true }),
      buy('2026-12-27'),
    ]);

    expect(wrap.purchases).toBe(YEAR_OF_CARD_USE.length);
  });

  it('gives every day with purchases its own count and total, in order', () => {
    const { days, purchases } = readyWrapOf([
      ...YEAR_OF_CARD_USE,
      buy(dayOf(4, 9), { type: 'Income', amount: 9000 }),
      buy(dayOf(4, 10), { isRecurring: true, amount: 5000 }),
    ]);
    const ninth = days.find(({ day }) => day === dayOf(4, 9));

    expect(ninth).toEqual({ day: dayOf(4, 9), purchases: 3, total: 137, isAtTopPlace: true });
    expect(days.map(({ day }) => day)).not.toContain(dayOf(4, 10));
    expect(days.map(({ day }) => day)).toEqual(days.map(({ day }) => day).sort());
    expect(days.reduce((sum, day) => sum + day.purchases, 0)).toBe(purchases);
  });

  it('counts saved bills as repeating charges, not as purchases', () => {
    const rent = ALL_YEAR.map((month) =>
      buy(dayOf(month, 5), { name: 'Rent', amount: 4000, isRecurring: true })
    );
    const wrap = readyWrapOf([...YEAR_OF_CARD_USE, ...rent]);
    const months = screenOf([...YEAR_OF_CARD_USE, ...rent], 'months');
    const repeats = screenOf([...YEAR_OF_CARD_USE, ...rent], 'repeats');

    expect(wrap.purchases).toBe(YEAR_OF_CARD_USE.length);
    expect(months?.leavesOutBills).toBe(true);
    expect(months?.busiest.total).toBeLessThan(4000);
    expect(repeats?.largest[0]).toEqual({ name: 'Rent', monthlyAmount: 4000 });
  });
});

describe('buildWrap: screens', () => {
  it('always offers the real count among three different answers', () => {
    for (let count = 10; count < 60; count += 1) {
      const entries = Array.from({ length: count }, (_, i) =>
        buy(dayOf(1 + (i % 12), 1 + (i % 25)))
      );
      const screen = screenOf(entries, 'count');

      expect(new Set(screen?.options).size).toBe(3);
      expect(screen?.options).toContain(count);
    }
  });

  it.each([
    [
      'a busy week',
      [1, 2, 3, 4, 5, 6, 7].flatMap((day) => Array(3).fill(buy(dayOf(6, day)))),
      'day',
      3,
    ],
    ['a year of card use', YEAR_OF_CARD_USE, 'week', 2],
    [
      'two purchases a month',
      ALL_YEAR.flatMap((m) => [buy(dayOf(m, 3)), buy(dayOf(m, 20))]),
      'month',
      2,
    ],
  ])('gives %s a rate that fits it', (_who, entries, unit, purchases) => {
    expect(screenOf(entries, 'count')?.pace).toEqual({ unit, purchases });
  });

  it('treats branches and spellings of one shop as one place', () => {
    const visits = [1, 5, 9, 13].flatMap((day) => [
      buy(dayOf(3, day), { name: 'Super-Pharm 101' }),
      buy(dayOf(3, day + 1), { name: 'SUPER PHARM 207' }),
      buy(dayOf(3, day + 2), { name: 'Super-Pharm 101' }),
    ]);

    expect(screenOf(visits, 'place')).toMatchObject({ name: 'Super-Pharm 101', visits: 12 });
  });

  it('offers no guess when two places are tied', () => {
    const entries = [1, 2, 3, 4, 5].flatMap((day) => [
      buy(dayOf(3, day), { name: 'A' }),
      buy(dayOf(3, day), { name: 'B', amount: 90 }),
      buy(dayOf(3, day), { name: `Once ${'xyzwv'[day - 1]}` }),
    ]);

    expect(screenOf(entries, 'place')).toMatchObject({ name: 'B', choices: [] });
  });

  it('never calls a month that is still running, or half covered, the calmest', () => {
    const entries = [
      buy(dayOf(4, 28), { amount: 1 }),
      ...[5, 6, 7, 8].flatMap((month) =>
        [1, 10, 20, 28].map((day) => buy(dayOf(month, day), { amount: month * 10 }))
      ),
      buy(dayOf(12, 2), { amount: 1 }),
    ];

    expect(screenOf(entries, 'months')).toMatchObject({
      busiest: { month: '2026-08' },
      calmest: { month: '2026-05' },
    });
  });

  it('finds a monthly charge but not a shop visited often or a price that jumps', () => {
    const entries = [
      ...YEAR_OF_CARD_USE,
      ...ALL_YEAR.map((month) =>
        buy(dayOf(month, 12), { name: 'Electricity', amount: month * 100 })
      ),
      ...ALL_YEAR.map((month) =>
        buy(dayOf(month, 14), { name: 'Sofa', amount: 300, isInstallment: true })
      ),
    ];

    expect(screenOf(entries, 'repeats')).toMatchObject({
      count: 1,
      largest: [{ name: 'Gym', monthlyAmount: 180 }],
    });
  });

  it('spreads a bill paid every second month', () => {
    const water = [1, 3, 5, 7].map((month) =>
      buy(dayOf(month, 5), { name: 'Water', amount: 140, isRecurring: true })
    );

    expect(screenOf([...YEAR_OF_CARD_USE, ...water], 'repeats')?.largest).toContainEqual({
      name: 'Water',
      monthlyAmount: 80,
    });
  });
});
