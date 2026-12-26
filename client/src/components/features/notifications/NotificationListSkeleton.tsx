import { Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import NotificationRow from '@/components/features/notifications/NotificationRow';
import { ANNOUNCEMENT_ICON_SIZE } from '@/components/features/notifications/styles';

const ROW_COUNT = 2;

const NotificationListSkeleton = () => (
  <Column spacing={0.5}>
    {Array.from({ length: ROW_COUNT }, (_, index) => (
      <NotificationRow
        key={index}
        icon={
          <Skeleton
            variant="circular"
            width={ANNOUNCEMENT_ICON_SIZE}
            height={ANNOUNCEMENT_ICON_SIZE}
            sx={{ flexShrink: 0 }}
          />
        }
        title={<Skeleton width="60%" />}
        // An announcement explains itself in about two lines.
        detail={
          <>
            <Skeleton width="95%" />
            <Skeleton width="50%" />
          </>
        }
      />
    ))}
  </Column>
);

export default NotificationListSkeleton;
