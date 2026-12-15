import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';
import PageLayout from '@/components/shared/layout/page/PageLayout';
import { usePageHeader } from '@/components/shared/layout/PageHeaderContext';

import ActivityFeed from './ActivityFeed';
import AdminDashboardSkeleton from './AdminDashboardSkeleton';
import AdminStatGroup from './AdminStatGroup';
import CollapsibleSection from './CollapsibleSection';
import CopySnapshotButton from './CopySnapshotButton';
import DownloadBackupButton from './DownloadBackupButton';
import FunnelBarList from './FunnelBarList';
import ResponsiveSection from './ResponsiveSection';
import RetentionSection from './RetentionSection';
import { useAdminAnalytics } from './useAdminAnalytics';
import { useAdminStats } from './useAdminStats';
import { useIsAdminDesktop } from './useIsAdminDesktop';
import UsersTable from './UsersTable';

export const AdminDashboard = () => {
  const { t } = useTranslation('admin');
  const isDesktop = useIsAdminDesktop();
  const { buildActivityStats, buildUserStats } = useAdminStats();

  usePageHeader(t('title'));

  const { data, isLoading, isError, funnel, funnelMax, adoption, adoptionMax } =
    useAdminAnalytics();

  if (isLoading || !data) {
    return (
      <PageLayout hasNaturalHeight spacing={3}>
        <AdminDashboardSkeleton />
      </PageLayout>
    );
  }

  if (isError) {
    return (
      <PageLayout hasNaturalHeight spacing={3}>
        <Column sx={{ alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
          <Typography color="error">Failed to load analytics</Typography>
        </Column>
      </PageLayout>
    );
  }

  const FunnelLayout = isDesktop ? Row : Column;

  return (
    <PageLayout hasNaturalHeight spacing={3}>
      <AdminStatGroup title={t('activity.title')} stats={buildActivityStats(data)} />
      <AdminStatGroup title={t('users.sectionTitle')} stats={buildUserStats(data)} />

      <FunnelLayout spacing={2} sx={isDesktop ? { '& > *': { flex: 1 } } : undefined}>
        <ResponsiveSection title={t('funnel.title')}>
          <FunnelBarList rows={funnel} max={funnelMax} />
        </ResponsiveSection>
        <ResponsiveSection title={t('adoption.title')}>
          <FunnelBarList rows={adoption} max={adoptionMax} />
        </ResponsiveSection>
      </FunnelLayout>

      <CollapsibleSection title={t('retention.title')}>
        <RetentionSection />
      </CollapsibleSection>

      <Row justifyContent="center" spacing={1.5}>
        <CopySnapshotButton />
        <DownloadBackupButton />
      </Row>

      <Box sx={{ borderTop: 1, borderColor: 'divider' }} />

      <ResponsiveSection title={t('allUsers.title')}>
        <UsersTable />
      </ResponsiveSection>

      <ResponsiveSection title={t('recent.title')} isInitiallyOpen>
        <ActivityFeed />
      </ResponsiveSection>
    </PageLayout>
  );
};
