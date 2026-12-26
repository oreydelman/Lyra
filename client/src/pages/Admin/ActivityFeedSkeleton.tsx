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

import { ACTIVITY_AVATAR_SIZE, getActivityDividerStyle, getActivityRowStyle } from './styles';

const ROW_COUNT = 5;

const ActivityFeedSkeleton = () => (
  <List disablePadding>
    {Array.from({ length: ROW_COUNT }, (_, index) => (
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
        {index < ROW_COUNT - 1 && (
          <Divider variant="inset" component="li" sx={getActivityDividerStyle()} />
        )}
      </Box>
    ))}
  </List>
);

export default ActivityFeedSkeleton;
