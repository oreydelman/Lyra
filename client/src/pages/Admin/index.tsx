import { ErrorState } from '@oreydelman/myui';
import { Column } from '@oreydelman/myui/layout';
import { usePageHeader } from '@oreydelman/myui/shell';
import { useTranslation } from 'react-i18next';

import AdminPageLayout from './AdminPageLayout';
import AnalysisCard from './AnalysisCard';
import FailuresCard from './FailuresCard';
import RecentActivityCard from './RecentActivityCard';
import { getActivityAndUsersStyle } from './styles';
import { useAdminAnalytics } from './useAdminAnalytics';
import UsersCard from './UsersCard';
import UsersOverviewCard from './UsersOverviewCard';

export const AdminDashboard = () => {
  const { t } = useTranslation('admin');
  const { data: overview, isError, refetch } = useAdminAnalytics();

  usePageHeader(t('title'));

  if (isError && !overview) {
    return (
      <AdminPageLayout>
        <ErrorState message={t('loadError')} onRetry={refetch} />
      </AdminPageLayout>
    );
  }

  return (
    <AdminPageLayout>
      <Column spacing={2}>
        <UsersOverviewCard overview={overview} />
        <FailuresCard />
        <Column sx={getActivityAndUsersStyle()}>
          <RecentActivityCard overview={overview} />
          <UsersCard activeWithTransactions={overview?.monthlyActiveWithTransactions} />
        </Column>
        <AnalysisCard overview={overview} />
      </Column>
    </AdminPageLayout>
  );
};
