import { PageLayout } from '@oreydelman/myui/layout';

import { useHasAnyTransaction } from '@/hooks/business/useHasAnyTransaction';
import { useOpen } from '@/hooks/common/useOpen';
import { useAccounts } from '@/hooks/entities/useAccounts';
import { usePaymentMethods } from '@/hooks/entities/usePaymentMethods';
import OnBoardingPage from '@/pages/OnBoarding';
import OverviewDashboard from '@/pages/Overview/OverviewDashboard';
import { OverviewFiltersProvider } from '@/pages/Overview/OverviewFiltersProvider';

const Overview = () => {
  const { accounts, isLoading: isAccountsLoading, errorUpdateCount } = useAccounts();
  const { paymentMethods, isLoading: loadingPaymentMethods } = usePaymentMethods();
  const { hasAnyTransaction, isLoading: loadingTransactions } = useHasAnyTransaction();
  const [isQuickAddOpen, openQuickAdd, closeQuickAdd] = useOpen();

  const hasAccount = accounts.length > 0;
  const hasPaymentMethod = paymentMethods.length > 0;
  // After a failed accounts load, first run shows its own loading and retry states. Swapping back to the
  // skeleton on every refetch would unmount it, and its remount would refetch again, forever.
  const loadingAccounts = isAccountsLoading && errorUpdateCount === 0;
  const isLoading = loadingAccounts || loadingPaymentMethods || loadingTransactions;

  // The first save completes the setup, but its form can stay open for another transaction.
  const isSetupComplete = hasAccount && hasPaymentMethod && hasAnyTransaction && !isQuickAddOpen;

  return (
    <PageLayout>
      {isLoading || isSetupComplete ? (
        <OverviewFiltersProvider>
          <OverviewDashboard isLoading={isLoading} />
        </OverviewFiltersProvider>
      ) : (
        <OnBoardingPage
          isQuickAddOpen={isQuickAddOpen}
          openQuickAdd={openQuickAdd}
          closeQuickAdd={closeQuickAdd}
        />
      )}
    </PageLayout>
  );
};

export default Overview;
