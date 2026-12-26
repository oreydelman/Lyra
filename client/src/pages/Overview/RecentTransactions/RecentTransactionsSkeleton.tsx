import { Skeleton } from '@mui/material';

import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import { FIT_ROW_ATTRIBUTE } from '@/hooks/common/useFittingRowCount';
import RecentTransactionsCard from '@/pages/Overview/RecentTransactions/RecentTransactionsCard';
import RecentTransactionsHeader from '@/pages/Overview/RecentTransactions/RecentTransactionsHeader';
import RecentTransactionsList from '@/pages/Overview/RecentTransactions/RecentTransactionsList';
import { getRecentRowStyle, RECENT_ICON_SIZE } from '@/pages/Overview/RecentTransactions/styles';
import { useRecentRowCount } from '@/pages/Overview/RecentTransactions/useRecentRowCount';

const RecentTransactionsSkeleton = () => {
  const { containerRef, count, isFitMode } = useRecentRowCount();

  return (
    <RecentTransactionsCard inert>
      <RecentTransactionsHeader hasSeeAll />
      <RecentTransactionsList viewportRef={containerRef} isFitMode={isFitMode}>
        {Array.from({ length: count }, (_, index) => (
          <ListRowSkeleton
            key={index}
            {...{ [FIT_ROW_ATTRIBUTE]: true }}
            sx={getRecentRowStyle()}
            icon={<Skeleton variant="rounded" width={RECENT_ICON_SIZE} height={RECENT_ICON_SIZE} />}
            titleWidth={72}
            subtitleWidth={140}
            valueWidth={48}
          />
        ))}
      </RecentTransactionsList>
    </RecentTransactionsCard>
  );
};

export default RecentTransactionsSkeleton;
