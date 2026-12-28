import {
  Box,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Skeleton,
} from '@mui/material';

import SkeletonText from '@/components/shared/ui/SkeletonText';

import {
  ACTIVITY_AVATAR_SIZE,
  getActivityDividerStyle,
  getActivityListStyle,
  getActivityRowStyle,
} from './styles';

interface ActivityFeedSkeletonProps {
  rowCount: number;
}

const ActivityFeedSkeleton = ({ rowCount }: ActivityFeedSkeletonProps) => (
  <List disablePadding sx={getActivityListStyle()} aria-busy>
    {Array.from({ length: rowCount }, (_, index) => (
      <Box key={index}>
        <ListItem sx={getActivityRowStyle()}>
          <ListItemAvatar sx={{ minWidth: 44 }}>
            <Skeleton
              variant="circular"
              width={ACTIVITY_AVATAR_SIZE}
              height={ACTIVITY_AVATAR_SIZE}
            />
          </ListItemAvatar>
          <ListItemText
            disableTypography
            primary={<SkeletonText width={120} sx={{ fontSize: 14 }} />}
            secondary={<SkeletonText width={80} sx={{ fontSize: 12 }} />}
          />
          <Skeleton variant="rounded" width={80} height={24} sx={{ borderRadius: '12px' }} />
        </ListItem>
        {index < rowCount - 1 && (
          <Divider variant="inset" component="li" sx={getActivityDividerStyle()} />
        )}
      </Box>
    ))}
  </List>
);

export default ActivityFeedSkeleton;
