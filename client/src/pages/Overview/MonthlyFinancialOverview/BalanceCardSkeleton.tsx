import dayjs, { Dayjs } from 'dayjs';

import BalanceCheckPromptSkeleton from '@/components/features/reconcile/BalanceCheckPromptSkeleton';
import AccountSelectSkeleton from '@/pages/Overview/MonthlyFinancialOverview/AccountSelectSkeleton';
import BalanceCard from '@/pages/Overview/MonthlyFinancialOverview/BalanceCard';
import MonthBalanceSkeleton from '@/pages/Overview/MonthlyFinancialOverview/MonthBalanceSkeleton';
import RetrospectiveSkeleton from '@/pages/Overview/MonthlyFinancialOverview/RetrospectiveOverview/RetrospectiveSkeleton';

interface BalanceCardSkeletonProps {
  month: Dayjs;
  hasCheckPrompt?: boolean;
  balanceSample?: string;
}

const BalanceCardSkeleton = ({
  month,
  hasCheckPrompt = true,
  balanceSample,
}: BalanceCardSkeletonProps) => {
  const isPastMonth = month.isBefore(dayjs().startOf('month'));

  return (
    <BalanceCard
      accountSelect={<AccountSelectSkeleton />}
      checkPrompt={hasCheckPrompt && !isPastMonth && <BalanceCheckPromptSkeleton />}
    >
      {isPastMonth ? (
        <RetrospectiveSkeleton />
      ) : (
        <MonthBalanceSkeleton balanceSample={balanceSample} />
      )}
    </BalanceCard>
  );
};

export default BalanceCardSkeleton;
