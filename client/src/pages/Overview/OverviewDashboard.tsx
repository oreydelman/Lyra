import { Column } from '@oreydelman/myui/layout';
import { usePrimaryAction } from '@oreydelman/myui/shell';
import { ActionFab, SlideOnChange } from '@oreydelman/myui/ui';
import { useCallback, useState } from 'react';

import CreateTransactionDialog from '@/components/features/transactions/CreateTransactionDialog';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useOpen } from '@/hooks/common/useOpen';
import BudgetsOverview from '@/pages/Overview/BudgetsOverview';
import MoneyCalendar from '@/pages/Overview/MoneyCalendar';
import MonthlyFinancialOverview from '@/pages/Overview/MonthlyFinancialOverview';
import OverviewCardsLayout from '@/pages/Overview/OverviewCardsLayout';
import OverviewCardsSkeleton from '@/pages/Overview/OverviewCardsSkeleton';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';
import OverviewHeader from '@/pages/Overview/OverviewHeader';
import RecentTransactions from '@/pages/Overview/RecentTransactions';
import RecurringSetupBanner from '@/pages/Overview/RecurringSetupBanner';
import ReviewTransactionsBanner from '@/pages/Overview/ReviewTransactionsBanner';
import TopSpendingCategories from '@/pages/Overview/TopSpendingCategories';
import { usePrefetchAdjacentOverviews } from '@/pages/Overview/usePrefetchAdjacentOverviews';
import YearWrapSheet from '@/pages/Overview/YearWrapSheet';
import { getMonthPosition } from '@/utils/date';

const OverviewDashboard = ({ isLoading }: { isLoading: boolean }) => {
  const [isCreateDialogOpen, openCreateDialog, closeCreateDialog] = useOpen();
  const [initialAccountId, setInitialAccountId] = useState<string | undefined>();
  const { account, date } = useOverviewFilters();
  const isSmallScreen = useIsSmallScreen();

  usePrefetchAdjacentOverviews(!isLoading);

  const openCreateTransaction = useCallback(() => {
    setInitialAccountId(account?._id);
    openCreateDialog();
  }, [account?._id, openCreateDialog]);

  // The screen already has its final shape while it loads, but nothing on it reacts yet.
  usePrimaryAction(isLoading ? null : openCreateTransaction);

  return (
    <Column height={'100%'} minHeight={0} spacing={2} sx={{ flex: 1 }} inert={isLoading}>
      <OverviewHeader isLoading={isLoading} />
      {!isLoading && <YearWrapSheet />}
      <Column height={'100%'} minHeight={0} spacing={4} sx={{ flex: 1 }}>
        {isLoading ? (
          <OverviewCardsSkeleton />
        ) : (
          <>
            <ReviewTransactionsBanner />
            <RecurringSetupBanner />
            <SlideOnChange position={getMonthPosition(date)} sx={{ flex: 1, minHeight: 0, gap: 4 }}>
              <OverviewCardsLayout
                balance={<MonthlyFinancialOverview />}
                calendar={<MoneyCalendar />}
                budgets={<BudgetsOverview />}
                topCategories={<TopSpendingCategories />}
                recentTransactions={<RecentTransactions onAddTransaction={openCreateTransaction} />}
              />
            </SlideOnChange>
          </>
        )}
      </Column>
      {!isSmallScreen && <ActionFab onClick={openCreateTransaction} />}
      {isCreateDialogOpen && (
        <CreateTransactionDialog
          isOpen={isCreateDialogOpen}
          closeDialog={closeCreateDialog}
          initialAccountId={initialAccountId}
        />
      )}
    </Column>
  );
};

export default OverviewDashboard;
