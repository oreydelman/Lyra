import { ListItemAvatar, ListItemText, Typography } from '@mui/material';
import { ReactNode } from 'react';

import { formatTimeAgo } from './activityTime';
import { NAME_TEXT } from './styles';
import UserAvatar from './UserAvatar';

interface ActivityUserSummaryProps {
  userName: string;
  userAvatar: string;
  latestAt: string;
  children?: ReactNode;
}

const ActivityUserSummary = ({
  userName,
  userAvatar,
  latestAt,
  children,
}: ActivityUserSummaryProps) => (
  <>
    <ListItemAvatar sx={{ minWidth: 44 }}>
      <UserAvatar name={userName} picture={userAvatar} />
    </ListItemAvatar>

    <ListItemText
      disableTypography
      sx={{ mr: 1.5 }}
      primary={
        <Typography noWrap {...NAME_TEXT} fontSize={14} fontWeight={600}>
          {userName}
        </Typography>
      }
      secondary={
        <>
          <Typography noWrap sx={{ fontSize: 12, color: 'text.secondary' }}>
            {formatTimeAgo(latestAt)}
          </Typography>
          {children}
        </>
      }
    />
  </>
);

export default ActivityUserSummary;
