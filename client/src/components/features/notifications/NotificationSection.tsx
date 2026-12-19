import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ComponentType } from 'react';

import { NOTIFICATION_ITEMS } from '@/components/features/notifications/notificationItems';
import { NotificationDto } from '@/types/Notification';

// The item map is keyed by type, so each component gets its own kind of notification; TypeScript
// just can't follow that link through the union.
type AnyNotificationItem = ComponentType<{ notification: NotificationDto; closePanel: () => void }>;

interface NotificationSectionProps {
  title?: string;
  notifications: NotificationDto[];
  closePanel: () => void;
}

const NotificationSection = ({ title, notifications, closePanel }: NotificationSectionProps) => (
  <Column spacing={0.5}>
    {title && (
      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ px: 1 }}>
        {title}
      </Typography>
    )}
    {notifications.map(notification => {
      const Item = NOTIFICATION_ITEMS[notification.type] as AnyNotificationItem;

      return <Item key={notification.id} notification={notification} closePanel={closePanel} />;
    })}
  </Column>
);

export default NotificationSection;
