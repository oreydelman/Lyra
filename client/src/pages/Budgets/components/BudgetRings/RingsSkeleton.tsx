import { Divider, Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import SkeletonText from '@/components/shared/ui/SkeletonText';
import {
  getRingGridStyle,
  HERO_RING,
  TILE_RING,
} from '@/pages/Budgets/components/BudgetRings/styles';

const TILE_COUNT = 6;

const RingsSkeleton = () => (
  <Column spacing={1.5}>
    <Column alignItems="center">
      <Skeleton variant="circular" width={HERO_RING.size} height={HERO_RING.size} />
      <SkeletonText variant="h6" width={112} sx={{ mt: 1.5 }} />
      <SkeletonText variant="body2" width={128} sx={{ py: 1.5 }} />
    </Column>
    <Divider />
    <Column sx={getRingGridStyle()}>
      {Array.from({ length: TILE_COUNT }, (_, index) => (
        <Column key={index} alignItems="center" sx={{ pt: 1.25, pb: 1 }}>
          <Skeleton variant="circular" width={TILE_RING.size} height={TILE_RING.size} />
          <SkeletonText variant="body2" width={56} sx={{ mt: 0.75 }} />
          <SkeletonText variant="caption" width={64} />
        </Column>
      ))}
    </Column>
  </Column>
);

export default RingsSkeleton;
