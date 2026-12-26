import { Skeleton } from '@mui/material';

import SkeletonText from '@/components/shared/ui/SkeletonText';
import PillSkeleton from '@/pages/Investments/PillSkeleton';
import PortfolioSummaryLayout from '@/pages/Investments/PortfolioSummaryLayout';
import {
  PRICES_DATE_STYLE,
  SUMMARY_STAT_STYLE,
  SUMMARY_VALUE_STYLE,
} from '@/pages/Investments/styles';
import { BREAKDOWN_BAR_HEIGHT } from '@/pages/Investments/ValueBreakdownBar';

const PortfolioSummarySkeleton = () => (
  <PortfolioSummaryLayout
    pricesDate={<SkeletonText sx={PRICES_DATE_STYLE} width={136} />}
    value={<SkeletonText sx={SUMMARY_VALUE_STYLE} width={144} />}
    profitPill={<PillSkeleton width={148} />}
    breakdownBar={<Skeleton variant="rounded" height={BREAKDOWN_BAR_HEIGHT} />}
    invested={<SkeletonText sx={SUMMARY_STAT_STYLE} width={72} />}
    profit={<SkeletonText sx={SUMMARY_STAT_STYLE} width={72} />}
  />
);

export default PortfolioSummarySkeleton;
