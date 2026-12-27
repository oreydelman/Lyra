import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

dayjs.extend(relativeTime);
dayjs.extend(utc);
dayjs.extend(timezone);

const ISRAEL_TIME_ZONE = 'Asia/Jerusalem';
const DATE_TIME_FORMAT = 'DD MMM · HH:mm';

export const toIsraelTime = (date: string | Date) => dayjs(date).tz(ISRAEL_TIME_ZONE);

export const formatTimeAgo = (isoDate: string, now: Date = new Date()): string => {
  if (dayjs(now).diff(isoDate, 'hour') < 24) {
    return dayjs(isoDate).from(now);
  }

  return toIsraelTime(isoDate).format(DATE_TIME_FORMAT);
};

// A run of events can cross midnight, where a bare clock time would be ambiguous.
export const formatEventTime = (isoDate: string, groupLatestAt: string): string => {
  const date = toIsraelTime(isoDate);
  const isSameDay = date.isSame(toIsraelTime(groupLatestAt), 'day');

  return date.format(isSameDay ? 'HH:mm' : DATE_TIME_FORMAT);
};
