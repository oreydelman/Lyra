import { Skeleton } from '@mui/material';

import SkeletonText from '@/components/shared/ui/SkeletonText';
import FundBadge from '@/pages/Investments/FundBadge';
import PillSkeleton from '@/pages/Investments/PillSkeleton';
import PurchaseCardLayout from '@/pages/Investments/PurchaseCardLayout';
import PurchaseMoneySkeleton from '@/pages/Investments/PurchaseMoneySkeleton';
import { PURCHASE_PROFIT_STYLE, SPARKLINE_HEIGHT } from '@/pages/Investments/styles';
import { OTHER_FUND_COLOR } from '@/theme/investmentColors';

const PurchaseCardSkeleton = () => (
  <PurchaseCardLayout
    badge={
      <Skeleton variant="rounded" sx={{ borderRadius: '8px' }}>
        <FundBadge label="S&P 500" color={OTHER_FUND_COLOR} />
      </Skeleton>
    }
    date={<Skeleton width={70} />}
    valueToday={<PurchaseMoneySkeleton width={96} />}
    profit={
      <>
        <SkeletonText sx={PURCHASE_PROFIT_STYLE} width={80} />
        <PillSkeleton width={72} />
      </>
    }
    invested={<PurchaseMoneySkeleton width={56} />}
    sparkline={<Skeleton variant="rounded" height={SPARKLINE_HEIGHT} />}
  />
);

export default PurchaseCardSkeleton;
