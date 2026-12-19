import { PageLayout } from '@oreydelman/myui/layout';

import { useHasAnyTransaction } from '@/hooks/business/useHasAnyTransaction';
import { useAccounts } from '@/hooks/entities/useAccounts';
import { usePaymentMethods } from '@/hooks/entities/usePaymentMethods';
import OnBoardingPage from '@/pages/OnBoarding';
import OverviewDashboard from '@/pages/Overview/OverviewDashboard';
import OverviewDashboardSkeleton from '@/pages/Overview/OverviewDashboardSkeleton';
import { OverviewFiltersProvider } from '@/pages/Overview/OverviewFiltersProvider';

const Overview = () => {
  const { accounts, isLoading: loadingAccounts } = useAccounts();
  const { paymentMethods, isLoading: loadingPaymentMethods } = usePaymentMethods();
  const { hasAnyTransaction, isLoading: loadingTransactions } = useHasAnyTransaction();

  const hasAccount = accounts.length > 0;
  const hasPaymentMethod = paymentMethods.length > 0;
  const isLoading = loadingAccounts || loadingPaymentMethods || loadingTransactions;

  const isSetupComplete = hasAccount && hasPaymentMethod && hasAnyTransaction;

  if (isLoading) {
    return (
      <PageLayout>
        <OverviewDashboardSkeleton />
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      {isSetupComplete ? (
        <OverviewFiltersProvider>
          <OverviewDashboard />
        </OverviewFiltersProvider>
      ) : (
        <OnBoardingPage />
      )}
    </PageLayout>
  );
};

export default Overview;
