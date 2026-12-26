import { Skeleton } from '@mui/material';

import CategoryIconFrameSkeleton from '@/components/features/categories/CategoryIconFrameSkeleton';
import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import SkeletonText from '@/components/shared/ui/SkeletonText';
import DonutSkeleton from '@/pages/FixedExpenses/DonutSkeleton';
import {
  DONUT_SIZE,
  LEGEND_DOT_SIZE,
  LEGEND_ROW,
  NEXT_CHARGE_ICON_SIZE,
} from '@/pages/FixedExpenses/styles';
import WideSummaryLayout, { WIDE_TOTAL_TEXT } from '@/pages/FixedExpenses/WideSummaryLayout';

interface WideSummarySkeletonProps {
  groupCount: number;
}

const WideSummarySkeleton = ({ groupCount }: WideSummarySkeletonProps) => (
  <WideSummaryLayout
    monthly={<SkeletonText {...WIDE_TOTAL_TEXT} width={200} />}
    yearly={<SkeletonText width={72} />}
    nextChargeIcon={<CategoryIconFrameSkeleton slotWidth={NEXT_CHARGE_ICON_SIZE} />}
    nextCharge={<Skeleton width={120} sx={{ display: 'inline-block' }} />}
    nextChargeAmount={<SkeletonText width={56} />}
    donut={<DonutSkeleton size={DONUT_SIZE.wide} />}
    legend={Array.from({ length: groupCount }, (_, index) => (
      <ListRowSkeleton
        key={index}
        {...LEGEND_ROW}
        icon={<Skeleton variant="circular" width={LEGEND_DOT_SIZE} height={LEGEND_DOT_SIZE} />}
        titleWidth={90}
        valueWidth={28}
      />
    ))}
  />
);

export default WideSummarySkeleton;
