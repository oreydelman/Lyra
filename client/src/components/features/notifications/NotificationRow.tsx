import { ButtonBase, Typography } from '@mui/material';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { ReactNode } from 'react';

import {
  getNotificationRowStyle,
  NOTIFICATION_ROW,
} from '@/components/features/notifications/styles';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';

dayjs.extend(relativeTime);

interface NotificationRowProps {
  icon: ReactNode;
  title: ReactNode;
  detail: ReactNode;
  createdAt?: string;
  // Without it the row can't be pressed, for one that is still loading.
  onOpen?: () => void;
}

const NotificationRow = ({ icon, title, detail, createdAt, onOpen }: NotificationRowProps) => (
  <ButtonBase onClick={onOpen} disabled={!onOpen} sx={getNotificationRowStyle()}>
    <ListRowLayout {...NOTIFICATION_ROW} icon={icon} title={title} subtitle={detail}>
      {createdAt && (
        <Typography variant="caption" color="text.disabled">
          {dayjs(createdAt).fromNow()}
        </Typography>
      )}
    </ListRowLayout>
  </ButtonBase>
);

export default NotificationRow;
