import { Box, Skeleton } from '@mui/material';
import { Center } from '@oreydelman/myui/layout';

import SkeletonText from '@/components/shared/ui/SkeletonText';
import { getDonutSkeletonStyle } from '@/pages/FixedExpenses/styles';

const DonutSkeleton = ({ size }: { size: number }) => (
  <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
    <Skeleton variant="circular" width={size} height={size} sx={getDonutSkeletonStyle()} />
    <Center sx={{ position: 'absolute', inset: 0 }}>
      <SkeletonText variant="h6" width={56} />
      <SkeletonText variant="caption" width={40} />
    </Center>
  </Box>
);

export default DonutSkeleton;
