import { Skeleton } from '@mui/material';

import SkeletonText from '@/components/shared/ui/SkeletonText';
import CompactSummaryLayout, {
  COMPACT_TOTAL_TEXT,
} from '@/pages/FixedExpenses/CompactSummaryLayout';
import DonutSkeleton from '@/pages/FixedExpenses/DonutSkeleton';
import { DONUT_SIZE } from '@/pages/FixedExpenses/styles';

const CompactSummarySkeleton = () => (
  <CompactSummaryLayout
    donut={<DonutSkeleton size={DONUT_SIZE.compact} />}
    yearly={<SkeletonText {...COMPACT_TOTAL_TEXT} width={104} />}
    nextChargeName={<Skeleton width={56} sx={{ display: 'inline-block' }} />}
    nextChargeWhen={<Skeleton width={56} />}
    nextChargeAmount={<SkeletonText variant="body2" width={40} />}
  />
);

export default CompactSummarySkeleton;
