import { daysBetween, distinctSorted, toMonth, toYear } from './days';
import { groupByPlace } from './places';
import {
  buildBigDayScreen,
  buildCountScreen,
  buildMonthsScreen,
  buildPlaceScreen,
  buildRepeatsScreen,
  buildWeekdayScreen,
  canClaimDays,
  countByWeekday,
  totalByMonth,
} from './screens';
import type {
  Wrap,
  WrapEntry,
  WrapMinimum,
  WrapPattern,
  WrapPeriod,
  WrapPeriodKind,
  WrapScreen,
} from './types';

export const WRAP_MINIMUM = { purchases: 10, days: 3 } as const satisfies WrapMinimum;

/** Someone who went and found a file gets a wrap from very little. */
export const FILE_WRAP_MINIMUM = { purchases: 5, days: 2 } as const satisfies WrapMinimum;

export const MIN_MONTHS_FOR_FULL_WRAP = 3;

const MAX_WEEK_SPAN_DAYS = 10;
const MONTHS_IN_YEAR = 12;

export interface BuildWrapOptions {
  /** Purchases after this day are ignored. 'YYYY-MM-DD'. */
  asOf: string;
  minimum: WrapMinimum;
}

/**
 * Turns purchases into the screens they can honestly support. The same entries always give the same
 * wrap: nothing here is random and nothing is written by AI.
 */
export const buildWrap = (entries: WrapEntry[], { asOf, minimum }: BuildWrapOptions): Wrap => {
  const expenses = entries.filter((entry) => isRealExpense(entry, asOf));
  const purchases = expenses.filter((entry) => !entry.isRecurring);
  const bills = expenses.filter((entry) => entry.isRecurring);

  if (!hasEnoughForWrap(purchases, minimum)) {
    return {
      kind: 'notEnough',
      purchases: purchases.length,
      hasRecurringBills: bills.length > 0,
    };
  }

  const places = groupByPlace(purchases);
  const period = toPeriod(purchases);

  return {
    kind: 'ready',
    period,
    purchases: purchases.length,
    places: places.length,
    screens: pickScreens(purchases, expenses, period, asOf),
    pattern: toPattern(purchases),
  };
};

export const hasEnoughForWrap = (purchases: { day: string }[], minimum: WrapMinimum): boolean =>
  purchases.length >= minimum.purchases &&
  new Set(purchases.map((purchase) => purchase.day)).size >= minimum.days;

const isRealExpense = (entry: WrapEntry, asOf: string): boolean =>
  entry.type === 'Expense' &&
  entry.amount > 0 &&
  entry.day <= asOf &&
  !entry.isAwaitingApproval &&
  !entry.isBalancingEntry;

const pickScreens = (
  purchases: WrapEntry[],
  expenses: WrapEntry[],
  period: WrapPeriod,
  asOf: string
): WrapScreen[] => {
  const spanDays = daysBetween(period.from, period.to) + 1;
  const hasRealDays = canClaimDays(purchases);
  const isFull = period.kind === 'year';
  const leavesOutBills = expenses.length > purchases.length;

  const screens: (WrapScreen | null)[] = [
    buildCountScreen(purchases, spanDays),
    buildPlaceScreen(groupByPlace(purchases)),
    hasRealDays ? buildWeekdayScreen(purchases, spanDays) : null,
    hasRealDays ? buildBigDayScreen(purchases) : null,
    isFull ? buildMonthsScreen(purchases, asOf, leavesOutBills) : null,
    isFull ? buildRepeatsScreen(expenses) : null,
  ];

  return screens.filter((screen): screen is WrapScreen => screen !== null);
};

const toPeriod = (purchases: WrapEntry[]): WrapPeriod => {
  const days = distinctSorted(purchases.map((entry) => entry.day));
  const from = days[0];
  const to = days[days.length - 1];

  return {
    kind: toPeriodKind(from, to, new Set(days.map(toMonth)).size),
    from,
    to,
    year: toYear(from) === toYear(to) ? toYear(from) : null,
  };
};

const toPeriodKind = (from: string, to: string, months: number): WrapPeriodKind => {
  if (daysBetween(from, to) < MAX_WEEK_SPAN_DAYS) {
    return 'week';
  }

  if (months === 1) {
    return 'month';
  }

  return months < MIN_MONTHS_FOR_FULL_WRAP ? 'months' : 'year';
};

const toPattern = (purchases: WrapEntry[]): WrapPattern => {
  const months = Array<number>(MONTHS_IN_YEAR).fill(0);
  totalByMonth(purchases).forEach(({ month, total }) => {
    months[Number(month.slice(5)) - 1] += total;
  });

  return {
    weekdays: toShares(countByWeekday(purchases)),
    months: toShares(months),
    purchases: purchases.length,
  };
};

const toShares = (values: number[]): number[] => {
  const largest = Math.max(...values);

  return values.map((value) => Math.round((value / largest) * 1000) / 1000);
};
