import { Avatar, ListItemAvatar, ListItemText, Typography } from '@mui/material';
import { ReactNode } from 'react';

import { formatTimeAgo } from './activityTime';
import { LAZY_AVATAR_SLOT_PROPS } from './avatarImageProps';
import { getInitials } from './getInitials';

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
      <Avatar
        src={userAvatar || undefined}
        slotProps={LAZY_AVATAR_SLOT_PROPS}
        sx={{
          width: 32,
          height: 32,
          fontSize: 13,
          fontWeight: 600,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
        }}
      >
        {getInitials(userName)}
      </Avatar>
    </ListItemAvatar>

    <ListItemText
      disableTypography
      primary={
        <Typography noWrap sx={{ fontSize: 14, fontWeight: 600 }}>
          {userName}
        </Typography>
      }
      secondary={
        <>
          <Typography noWrap sx={{ fontSize: 12, color: 'text.disabled' }}>
            {formatTimeAgo(latestAt)}
          </Typography>
          {children}
        </>
      }
    />
  </>
);

export default ActivityUserSummary;
