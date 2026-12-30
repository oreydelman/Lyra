import { crashPageOf } from '@lyra/shared';
import { TFunction } from 'i18next';

import { RecentActivityDto } from '@/types/Admin';

// Keeps a page path like /budgets reading left to right inside a Hebrew label.
const isolateLeftToRight = (text: string) => `\u2066${text}\u2069`;

const describeSubject = (t: TFunction<'admin'>, event: RecentActivityDto['event'], subjectId: string) => {
  switch (event) {
    case 'share_clicked':
      return t(`recent.shareMethod.${subjectId}`);
    case 'import_failed':
      return t(`failures.imports.reason.${subjectId}`, { defaultValue: subjectId });
    case 'first_transaction_started':
      return t(`recent.firstTransactionEntry.${subjectId}`, { defaultValue: subjectId });
    case 'year_wrap_opened':
    case 'year_wrap_finished':
    case 'year_wrap_picture_taken':
      return t(`yearWrap.entry.${subjectId}`, { defaultValue: subjectId });
    case 'app_crashed':
      return isolateLeftToRight(crashPageOf(subjectId));
    default:
      return null;
  }
};

// Events recorded before their subject was saved have none and keep the plain label.
export const buildEventLabel = (
  t: TFunction<'admin'>,
  { event, subjectId }: Pick<RecentActivityDto, 'event' | 'subjectId'>
) => {
  const label = t(`recent.event.${event}`);
  const subject = subjectId ? describeSubject(t, event, subjectId) : null;

  if (!subject) {
    return label;
  }

  return `${label}: ${subject}`;
};
