import dayjs, { Dayjs } from 'dayjs';
import { TFunction } from 'i18next';

const formatDaysAndMonths = (t: TFunction<'admin'>, first: Dayjs, last: Dayjs) => {
  if (first.isSame(last, 'month')) {
    return t('signups.range', {
      startDay: first.format('D'),
      endDay: last.format('D'),
      month: last.format('MMMM'),
    });
  }

  return t('signups.rangeAcrossMonths', {
    startDay: first.format('D'),
    startMonth: first.format('MMMM'),
    endDay: last.format('D'),
    endMonth: last.format('MMMM'),
  });
};

export const formatSignupRange = (
  t: TFunction<'admin'>,
  firstKey: string,
  lastKey: string,
  todayKey: string
) => {
  const last = dayjs(lastKey);
  const range = formatDaysAndMonths(t, dayjs(firstKey), last);

  return last.isSame(todayKey, 'year')
    ? range
    : t('signups.rangeInYear', { range, year: last.format('YYYY') });
};
