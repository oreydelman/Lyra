import type { ReadyWrap, WrapDay, WrapPeriod, WrapScreen } from '@lyra/shared';
import { getWrapSeason } from '@lyra/shared';

import { getWeekdayName } from '@/components/features/yearWrap/format';
import { getIsraelToday } from '@/utils/israelToday';

export interface SceneDay extends WrapDay {
  /** Set when one strip stands for several days, which happens only with years of files. */
  lastDay: string;
  /** How tall the strip is, 0 to 1. */
  height: number;
  weekday: number;
  column: number;
}

export interface SceneColumn {
  label: string;
  /** 0 to 1. */
  height: number;
  isTop: boolean;
}

export interface SceneBill {
  name: string;
  monthlyAmount: number;
  height: number;
}

export interface SceneData {
  days: SceneDay[];
  /** The day of every strip. Short periods give each day a few strips side by side. */
  dayOfStrip: number[];
  weekdays: SceneColumn[];
  months: SceneColumn[];
  bills: SceneBill[];
  bigDay: number;
  title: string;
  /** Where the last screen goes, while people celebrate the new year. */
  nextTitle: string | null;
  /** 1 when time runs from right to left. */
  direction: 1 | -1;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const FEWEST_STRIPS = 365;
const MOST_DAYS = 731;
const LOWEST_COLUMN = 0.04;
const MOST_MONTH_LABELS = 12;

/** Short periods give each day several strips, and years of files give a strip several days. */
export const isStripADay = ({ from, to }: WrapPeriod): boolean => {
  const length = countDays(from, to);

  return length <= MOST_DAYS && toStripsPerDay(length) === 1;
};

export const buildSceneData = (
  { days, period, screens }: ReadyWrap,
  locale: string,
  isRtl: boolean
): SceneData => {
  const sceneDays = fillDays(days, period);
  const stripsPerDay = toStripsPerDay(sceneDays.length);
  const year = period.year ?? Number(period.to.slice(0, 4));
  const season = getWrapSeason(getIsraelToday());

  return {
    days: sceneDays,
    dayOfStrip: sceneDays.flatMap((_, day) => Array<number>(stripsPerDay).fill(day)),
    weekdays: toWeekdays(sceneDays, locale),
    months: toMonths(sceneDays),
    bills: toBills(screens),
    bigDay: findBigDay(sceneDays, screens),
    title: String(year),
    nextTitle: season.isOpen && season.year === year ? String(year + 1) : null,
    direction: isRtl ? 1 : -1,
  };
};

const toStripsPerDay = (days: number) => Math.max(1, Math.round(FEWEST_STRIPS / days));

const countDays = (from: string, to: string) =>
  Math.round((toTime(to) - toTime(from)) / DAY_MS) + 1;

const toTime = (day: string) => Date.parse(`${day}T00:00:00Z`);

const toDay = (time: number) => new Date(time).toISOString().slice(0, 10);

const fillDays = (days: WrapDay[], { from, to }: WrapPeriod): SceneDay[] => {
  const known = new Map(days.map(day => [day.day, day]));
  const length = countDays(from, to);
  const step = Math.ceil(length / MOST_DAYS);
  const firstMonth = toMonthNumber(from);
  const largest = Math.max(...days.map(({ total }) => total));

  const filled = Array.from({ length: Math.ceil(length / step) }, (_, index) => {
    const inside = Array.from({ length: step }, (_unused, offset) =>
      toDay(toTime(from) + (index * step + offset) * DAY_MS)
    ).filter(day => day <= to);
    const found = inside.flatMap(day => known.get(day) ?? []);
    const [first] = inside;

    return {
      day: first,
      lastDay: inside[inside.length - 1],
      purchases: sum(found.map(({ purchases }) => purchases)),
      total: sum(found.map(({ total }) => total)),
      isAtTopPlace: found.some(({ isAtTopPlace }) => isAtTopPlace),
      weekday: new Date(toTime(first)).getUTCDay(),
      column: toMonthNumber(first) - firstMonth,
    };
  });
  const tallest = Math.max(largest, ...filled.map(({ total }) => total));

  // The curve keeps ordinary days visible beside one very expensive day.
  return filled.map(day => ({ ...day, height: (day.total / tallest) ** 0.6 }));
};

const toMonthNumber = (day: string) => Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7)) - 1;

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const toColumns = (values: number[], labels: string[]): SceneColumn[] => {
  const largest = Math.max(...values);

  return values.map((value, index) => ({
    label: labels[index],
    height: Math.max(LOWEST_COLUMN, value / largest),
    isTop: value === largest,
  }));
};

const toWeekdays = (days: SceneDay[], locale: string) =>
  toColumns(
    Array.from({ length: 7 }, (_, weekday) =>
      sum(days.filter(day => day.weekday === weekday).map(({ purchases }) => purchases))
    ),
    Array.from({ length: 7 }, (_, weekday) => getWeekdayName(weekday, locale, 'narrow'))
  );

const toMonths = (days: SceneDay[]) => {
  const count = days[days.length - 1].column + 1;
  const totals = Array<number>(count).fill(0);
  days.forEach(({ column, total }) => {
    totals[column] += total;
  });
  const first = toMonthNumber(days[0].day);
  const labelEvery = Math.ceil(count / MOST_MONTH_LABELS);

  return toColumns(
    totals,
    totals.map((_, index) => (index % labelEvery === 0 ? String(((first + index) % 12) + 1) : ''))
  );
};

const toBills = (screens: WrapScreen[]): SceneBill[] => {
  const screen = screens.find(({ kind }) => kind === 'repeats');
  const bills = screen?.kind === 'repeats' ? screen.largest : [];
  const largest = Math.max(...bills.map(({ monthlyAmount }) => monthlyAmount));

  return bills.map(bill => ({ ...bill, height: 0.25 + 0.75 * (bill.monthlyAmount / largest) }));
};

const findBigDay = (days: SceneDay[], screens: WrapScreen[]) => {
  const screen = screens.find(({ kind }) => kind === 'bigDay');

  return screen?.kind === 'bigDay'
    ? days.findIndex(({ day, lastDay }) => day <= screen.day && screen.day <= lastDay)
    : 0;
};
