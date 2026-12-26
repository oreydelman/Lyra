import { buildWrap, FILE_WRAP_MINIMUM, ReadyWrap, WrapEntry } from '@lyra/shared';

export type SampleKind = 'year' | 'month';

export interface SampleNames {
  places: string[];
  bills: string[];
}

const DAY_MS = 24 * 60 * 60 * 1000;
const SAMPLE_MONTH = 3;
const PURCHASES_A_DAY = 0.92;
const WEEKDAY_WEIGHTS = [0.9, 0.7, 0.8, 0.95, 1.7, 1.35, 0.35];
const MONTH_WEIGHTS = [0.8, 0.7, 0.95, 1.05, 0.9, 1, 1.25, 1.5, 1.1, 0.9, 1, 0.85];
const PLACE_WEIGHTS = [0.33, 0.24, 0.13, 0.1, 0.08, 0.08, 0.04];
const PLACE_PRICES = [16, 240, 42, 260, 75, 68, 90];
const BILL_PRICES = [199, 99, 21];
const BILL_DAY = 10;

/** Made-up purchases for visitors without a file. The same year always gives the same wrap. */
export const buildSampleWrap = (kind: SampleKind, year: number, names: SampleNames): ReadyWrap => {
  const months = kind === 'month' ? [SAMPLE_MONTH] : MONTH_WEIGHTS.map((_, index) => index + 1);
  const wrap = buildWrap(
    months.flatMap(month => [
      ...buildPurchases(year, month, names),
      ...buildBills(year, month, names),
    ]),
    { asOf: `${year}-12-31`, minimum: FILE_WRAP_MINIMUM }
  );

  if (wrap.kind !== 'ready') {
    throw new Error('The sample must always make a wrap');
  }

  return wrap;
};

const buildPurchases = (year: number, month: number, { places }: SampleNames): WrapEntry[] => {
  const next = createSequence(month);

  return getDays(year, month).flatMap(date => {
    const expected = PURCHASES_A_DAY * WEEKDAY_WEIGHTS[date.getUTCDay()] * MONTH_WEIGHTS[month - 1];
    const count = Math.floor(expected + next() * 1.6);

    return Array.from({ length: count }, () => {
      const place = pickPlace(next());

      return toExpense(date, places[place], Math.round(PLACE_PRICES[place] * (0.6 + next() * 0.9)));
    });
  });
};

const buildBills = (year: number, month: number, { bills }: SampleNames): WrapEntry[] =>
  bills.map((name, index) =>
    toExpense(new Date(Date.UTC(year, month - 1, BILL_DAY + index)), name, BILL_PRICES[index])
  );

const toExpense = (date: Date, name: string, amount: number): WrapEntry => ({
  day: date.toISOString().slice(0, 10),
  type: 'Expense',
  name,
  amount,
});

const getDays = (year: number, month: number): Date[] => {
  const first = Date.UTC(year, month - 1, 1);
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();

  return Array.from({ length: count }, (_, index) => new Date(first + index * DAY_MS));
};

const pickPlace = (chance: number): number => {
  let passed = 0;
  const place = PLACE_WEIGHTS.findIndex(weight => {
    passed += weight;

    return chance < passed;
  });

  return place === -1 ? 0 : place;
};

/** Numbers between 0 and 1 that look random and are the same on every visit. */
const createSequence = (seed: number) => {
  let state = seed * 7919 + 13;

  return () => {
    state = (state * 48271) % 2147483647;

    return state / 2147483647;
  };
};
