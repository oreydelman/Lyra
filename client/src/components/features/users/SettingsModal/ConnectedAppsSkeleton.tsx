import { Paper, Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import {
  CONNECTED_APP_ROW,
  getConnectedAppCardStyle,
  getConnectedAppIconStyle,
} from '@/components/features/users/SettingsModal/styles';
import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import SkeletonText from '@/components/shared/ui/SkeletonText';

const ROW_COUNT = 2;
const ICON_SIZE = 24;

const ConnectedAppsSkeleton = () => (
  <Column spacing={1.5}>
    {Array.from({ length: ROW_COUNT }, (_, index) => (
      <Paper key={index} variant="outlined" sx={getConnectedAppCardStyle()}>
        <ListRowSkeleton
          {...CONNECTED_APP_ROW}
          icon={
            <Skeleton
              variant="rounded"
              width={ICON_SIZE}
              height={ICON_SIZE}
              sx={getConnectedAppIconStyle()}
            />
          }
          badge={
            <Skeleton variant="rounded" width={72} height={24} sx={{ borderRadius: '12px' }} />
          }
          titleWidth={64}
          subtitleWidth="80%"
          endAction={<Skeleton variant="rounded" width={72} height={32} />}
        >
          {/* The details take a second line on a phone. */}
          <SkeletonText variant="caption" width="50%" display={{ xs: 'block', sm: 'none' }} />
          <SkeletonText variant="caption" width={80} sx={{ mt: 0.5 }} />
        </ListRowSkeleton>
      </Paper>
    ))}
  </Column>
);

export default ConnectedAppsSkeleton;
