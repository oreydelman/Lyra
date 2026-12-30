import type { WrapPeriod } from '@lyra/shared';

import { getMonthName } from '@/utils/monthNames';

const toDate = (day: string) => new Date(`${day}T00:00:00Z`);

const formatRange = (
  { from, to }: WrapPeriod,
  locale: string,
  options: Intl.DateTimeFormatOptions
) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).formatRange(
    toDate(from),
    toDate(to)
  );

/** The large print on the note: '2026', 'March 2026' or 'Jun 1 – 7'. */
export const getPeriodTitle = (period: WrapPeriod, locale: string): string => {
  if (period.kind === 'week') {
    return keepRangeOrder(formatRange(period, locale, { day: 'numeric', month: 'short' }));
  }

  if (period.kind !== 'year') {
    return formatRange(period, locale, { month: 'long', year: 'numeric' });
  }

  return period.year === null
    ? keepRangeOrder(`${period.from.slice(0, 4)}–${period.to.slice(0, 4)}`)
    : String(period.year);
};

// Hebrew text would otherwise print 1–7 as 7–1.
const keepRangeOrder = (text: string) =>
  text.replace(/\d+\s*–\s*\d+/g, range => `\u2066${range}\u2069`);

/** The first and last month, or null when the title already covers the whole period. */
export const getPartOfYear = (
  period: WrapPeriod,
  locale: string
): { from: string; to: string } | null => {
  if (period.kind !== 'year') {
    return null;
  }

  const first = Number(period.from.slice(5, 7)) - 1;
  const last = Number(period.to.slice(5, 7)) - 1;
  const isWholeYear = period.year !== null && first === 0 && last === 11;

  return isWholeYear ? null : { from: getMonthName(first, locale), to: getMonthName(last, locale) };
};

export const getWeekdayName = (
  weekday: number,
  locale: string,
  weekdayStyle: 'long' | 'narrow' = 'long'
): string =>
  // January 2, 2000 was a Sunday.
  new Intl.DateTimeFormat(locale, { weekday: weekdayStyle, timeZone: 'UTC' }).format(
    new Date(Date.UTC(2000, 0, 2 + weekday))
  );

export const getDayName = (day: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    toDate(day)
  );

export const getMonthNameOf = (month: string, locale: string): string =>
  getMonthName(Number(month.slice(5, 7)) - 1, locale);

export const getMonthLetter = (month: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, { month: 'narrow', timeZone: 'UTC' }).format(
    toDate(`${month}-01`)
  );

/** 'Thursday, July 30', or the first and last day when there are several. */
export const getDaysName = (from: string, to: string, locale: string): string =>
  from === to
    ? new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        timeZone: 'UTC',
      }).format(toDate(from))
    : keepRangeOrder(
        formatRange({ kind: 'week', from, to, year: null }, locale, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      );
