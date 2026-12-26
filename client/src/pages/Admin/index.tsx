import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { usePageHeader } from '@oreydelman/myui/shell';
import { useTranslation } from 'react-i18next';

import { AnalyticsOverviewDto } from '@/types/Admin';

import ActivityFeed from './ActivityFeed';
import AdminDashboardLayout, { AdminFigures } from './AdminDashboardLayout';
import AdminPageLayout from './AdminPageLayout';
import CopySnapshotButton from './CopySnapshotButton';
import DownloadBackupButton from './DownloadBackupButton';
import FunnelChart from './FunnelChart';
import { ADOPTION_ROWS, FUNNEL_ROWS } from './funnelRows';
import { LOADING_DASHBOARD } from './loadingDashboard';
import RetentionSection from './RetentionSection';
import { useAdminAnalytics } from './useAdminAnalytics';
import UsersTable from './UsersTable';
import WhatFailedSection from './WhatFailedSection';

export const AdminDashboard = () => {
  const { t } = useTranslation('admin');
  const { data, isError } = useAdminAnalytics();

  usePageHeader(t('title'));

  const buildFigures = (analytics: AnalyticsOverviewDto): AdminFigures => {
    const { totalUsers, activatedUsers, newUsersToday } = analytics;
    const activatedPct = totalUsers > 0 ? Math.round((activatedUsers / totalUsers) * 100) : 0;

    return {
      ...analytics,
      newTodayBadge:
        newUsersToday > 0
          ? { text: t('users.badge', { count: newUsersToday }), color: 'success' }
          : undefined,
      activatedBadge: { text: `${activatedPct}%`, color: 'success' },
    };
  };

  if (!data) {
    return (
      <AdminPageLayout isLoading>
        <AdminDashboardLayout {...LOADING_DASHBOARD} />
      </AdminPageLayout>
    );
  }

  if (isError) {
    return (
      <AdminPageLayout>
        <Column sx={{ alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
          <Typography color="error">Failed to load analytics</Typography>
        </Column>
      </AdminPageLayout>
    );
  }

  return (
    <AdminPageLayout>
      <AdminDashboardLayout
        figures={buildFigures(data)}
        funnelChart={<FunnelChart rows={FUNNEL_ROWS} data={data} />}
        adoptionChart={<FunnelChart rows={ADOPTION_ROWS} data={data} />}
        retention={<RetentionSection />}
        failures={<WhatFailedSection />}
        actions={
          <>
            <CopySnapshotButton />
            <DownloadBackupButton />
          </>
        }
        users={<UsersTable />}
        activity={<ActivityFeed />}
      />
    </AdminPageLayout>
  );
};
