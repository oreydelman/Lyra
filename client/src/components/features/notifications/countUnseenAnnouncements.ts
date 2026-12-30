import { NotificationDto } from '@/types/Notification';

export const countUnseenAnnouncements = (updates: NotificationDto[]) =>
  updates.filter(({ type, data }) => type !== 'billApproval' && 'isSeen' in data && !data.isSeen)
    .length;
