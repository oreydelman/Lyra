import { distinctSorted, toMonth, toWeekday } from './days';
import type { Place } from './places';
import { findRepeatingCharges } from './repeats';
import type {
  BigDayScreen,
  CountScreen,
  MonthsScreen,
  MonthTotal,
  PlaceScreen,
  RepeatsScreen,
  WeekdayScreen,
  WrapEntry,
  WrapPace,
} from './types';

const MIN_VISITS = 3;
const MIN_PLACES_TO_GUESS = 3;
const MIN_PURCHASES_ON_BIG_DAY = 3;
const MIN_DAYS_FOR_DAY_CLAIMS = 5;
const MAX_PURCHASES_A_DAY = 5;
const MIN_WEEKS_FOR_WEEKDAY = 2;
const MIN_MONTHS = 3;
const MAX_REPEATS_LISTED = 3;
const SHORT_SPAN_DAYS = 14;
const SMALLEST_PACE = 2;
const FIRST_WEEK = 7;
const LAST_WEEK_STARTS = 22;

const PACE_UNITS = {
  day: { unit: 'day', days: 1 },
  week: { unit: 'week', days: 7 },
  month: { unit: 'month', days: 30 },
} as const;

// Wrong answers sit around the right one in a different way each time, so its place never gives it away.
const WRONG_COUNT_RATIOS = [
  [0.62, 1.55],
  [1.4, 1.9],
  [0.45, 0.7],
];

export const buildCountScreen = (purchases: WrapEntry[], spanDays: number): CountScreen => {
  const count = purchases.length;
  const ratios = WRONG_COUNT_RATIOS[count % WRONG_COUNT_RATIOS.length];

  return {
    kind: 'count',
    purchases: count,
    options: [count, ...ratios.map((ratio) => Math.round(count * ratio))].sort((a, b) => a - b),
    pace: toPace(count, spanDays),
  };
};

const toPace = (count: number, spanDays: number): WrapPace | null => {
  const units = spanDays < SHORT_SPAN_DAYS ? [PACE_UNITS.day] : [PACE_UNITS.week, PACE_UNITS.month];

  return (
    units
      .map(({ unit, days }) => ({ unit, purchases: Math.round((count / spanDays) * days) }))
      .find(({ purchases }) => purchases >= SMALLEST_PACE) ?? null
  );
};

export const buildPlaceScreen = (places: Place[]): PlaceScreen | null => {
  const [top, second] = places;

  if (!top || top.entries.length < MIN_VISITS) {
    return null;
  }

  const hasClearWinner =
    places.length >= MIN_PLACES_TO_GUESS && top.entries.length > second.entries.length;

  return {
    kind: 'place',
    name: top.name,
    visits: top.entries.length,
    choices: hasClearWinner
      ? distinctSorted(places.slice(0, MIN_PLACES_TO_GUESS).map((place) => place.name))
      : [],
  };
};

/**
 * Someone who types a whole month in one sitting has dates that say when they typed, not when they
 * bought, so nothing is claimed about days.
 */
export const canClaimDays = (purchases: WrapEntry[]): boolean => {
  const days = new Set(purchases.map((entry) => entry.day)).size;

  return days >= MIN_DAYS_FOR_DAY_CLAIMS && purchases.length / days <= MAX_PURCHASES_A_DAY;
};

export const countByWeekday = (purchases: WrapEntry[]): number[] => {
  const counts = Array<number>(7).fill(0);
  purchases.forEach((entry) => {
    counts[toWeekday(entry.day)] += 1;
  });

  return counts;
};

export const buildWeekdayScreen = (
  purchases: WrapEntry[],
  spanDays: number
): WeekdayScreen | null => {
  if (spanDays < MIN_WEEKS_FOR_WEEKDAY * 7) {
    return null;
  }

  const byWeekday = countByWeekday(purchases);
  const most = Math.max(...byWeekday);
  const isTied = byWeekday.filter((count) => count === most).length > 1;

  if (isTied) {
    return null;
  }

  return { kind: 'weekday', weekday: byWeekday.indexOf(most), purchases: most, byWeekday };
};

export const buildBigDayScreen = (purchases: WrapEntry[]): BigDayScreen | null => {
  const days = distinctSorted(purchases.map((entry) => entry.day)).map((day) => {
    const ofDay = purchases.filter((entry) => entry.day === day);

    return { day, count: ofDay.length, total: ofDay.reduce((sum, e) => sum + e.amount, 0) };
  });
  const [biggest] = days.sort((a, b) => b.count - a.count || b.total - a.total);

  if (!biggest || biggest.count < MIN_PURCHASES_ON_BIG_DAY) {
    return null;
  }

  return { kind: 'bigDay', day: biggest.day, purchases: biggest.count };
};

export const totalByMonth = (purchases: WrapEntry[]): MonthTotal[] => {
  const totals = new Map<string, number>();
  purchases.forEach((entry) => {
    const month = toMonth(entry.day);
    totals.set(month, (totals.get(month) ?? 0) + entry.amount);
  });

  return [...totals]
    .map(([month, total]) => ({ month, total }))
    .sort((a, b) => (a.month < b.month ? -1 : 1));
};

export const buildMonthsScreen = (
  purchases: WrapEntry[],
  asOf: string,
  leavesOutBills: boolean
): MonthsScreen | null => {
  const totals = totalByMonth(purchases);

  if (totals.length < MIN_MONTHS) {
    return null;
  }

  const byTotal = [...totals].sort((a, b) => b.total - a.total);
  const wholeMonths = byTotal.filter(({ month }) => isWholeMonth(month, purchases, asOf));
  const calmest = wholeMonths[wholeMonths.length - 1];
  const canCompare = wholeMonths.length >= MIN_MONTHS && calmest.month !== byTotal[0].month;

  return {
    kind: 'months',
    busiest: byTotal[0],
    calmest: canCompare ? calmest : null,
    totals,
    leavesOutBills,
  };
};

export const buildRepeatsScreen = (expenses: WrapEntry[]): RepeatsScreen | null => {
  const charges = findRepeatingCharges(expenses);

  if (charges.length === 0) {
    return null;
  }

  return {
    kind: 'repeats',
    count: charges.length,
    monthlyTotal: charges.reduce((sum, charge) => sum + charge.monthlyAmount, 0),
    largest: charges.slice(0, MAX_REPEATS_LISTED),
  };
};

// A month that is still running, or that the file only starts or ends in, would look calm for no reason.
const isWholeMonth = (month: string, purchases: WrapEntry[], asOf: string): boolean => {
  const days = distinctSorted(purchases.map((entry) => entry.day));
  const first = days[0];
  const last = days[days.length - 1];

  if (month === toMonth(asOf)) {
    return false;
  }

  const startsInside = month === toMonth(first) && Number(first.slice(8)) > FIRST_WEEK;
  const endsInside = month === toMonth(last) && Number(last.slice(8)) < LAST_WEEK_STARTS;

  return !startsInside && !endsInside;
};
