import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { IRecurringTemplate } from '../../models/RecurringTemplate';

dayjs.extend(utc);

type SeriesIdentity = Pick<
  IRecurringTemplate,
  'name' | 'category' | 'fromAccount' | 'toAccount' | 'type'
>;

// "This and future" ends a series on the last day of a month and starts its continuation the day
// after. The two are not linked in the database, so they are recognized by that and by what they are.
export const getContinuationStart = (endDate?: Date): Date | null =>
  endDate ? dayjs.utc(endDate).startOf('day').add(1, 'day').toDate() : null;

const isSameRef = (a?: unknown, b?: unknown) => !!a && !!b && String(a) === String(b);

export const isContinuationOf = (series: SeriesIdentity, candidate: SeriesIdentity): boolean => {
  if (series.type === 'Transfer' && candidate.type === 'Transfer') {
    return (
      isSameRef(series.fromAccount, candidate.fromAccount) &&
      isSameRef(series.toAccount, candidate.toAccount)
    );
  }

  return (
    (!!series.name && series.name === candidate.name) ||
    isSameRef(series.category, candidate.category)
  );
};
