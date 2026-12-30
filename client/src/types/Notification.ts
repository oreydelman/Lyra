import { AnnouncementId } from '@lyra/shared';

import { PendingBillDto } from '@/types/Bill';

export type NotificationSectionId = 'action' | 'update';

interface BaseNotificationDto<Type extends string, Data> {
  id: string;
  type: Type;
  section: NotificationSectionId;
  createdAt: string;
  data: Data;
}

export interface AnnouncementNotificationData {
  announcementId: AnnouncementId;
  isSeen: boolean;
}

export interface YearWrapNotificationData {
  year: number;
  isSeen: boolean;
}

export type NotificationDto =
  | BaseNotificationDto<'billApproval', PendingBillDto>
  | BaseNotificationDto<'announcement', AnnouncementNotificationData>
  | BaseNotificationDto<'yearWrap', YearWrapNotificationData>;

export interface NotificationItemProps<Type extends NotificationDto['type']> {
  notification: Extract<NotificationDto, { type: Type }>;
  closePanel: () => void;
}
