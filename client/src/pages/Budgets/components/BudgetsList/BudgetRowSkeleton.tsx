import { Box, Skeleton } from '@mui/material';

import SkeletonText from '@/components/shared/ui/SkeletonText';
import { getSummaryStyle } from '@/pages/Budgets/components/BudgetsList/styles';

const BudgetRowSkeleton = () => (
  <Box sx={getSummaryStyle('top')}>
    <Skeleton
      variant="rounded"
      width={40}
      height={40}
      sx={{ gridArea: 'icon', borderRadius: '12px' }}
    />
    <SkeletonText width={96} sx={{ gridArea: 'name' }} />
    <Skeleton variant="rounded" height={6} sx={{ gridArea: 'bar' }} />
    <SkeletonText
      variant="caption"
      width={104}
      sx={{ gridArea: 'amounts', display: { xs: 'none', lg: 'block' } }}
    />
    <SkeletonText width={80} sx={{ gridArea: 'left' }} />
  </Box>
);

export default BudgetRowSkeleton;
