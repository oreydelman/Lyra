import { TFunction } from 'i18next';

import { RecentActivityDto } from '@/types/Admin';

// Shares recorded before the method was saved have no subject and keep the plain label.
export const buildEventLabel = (
  t: TFunction<'admin'>,
  { event, subjectId }: Pick<RecentActivityDto, 'event' | 'subjectId'>
) => {
  const label = t(`recent.event.${event}`);

  if (event !== 'share_clicked' || !subjectId) {
    return label;
  }

  return `${label}: ${t(`recent.shareMethod.${subjectId}`)}`;
};
