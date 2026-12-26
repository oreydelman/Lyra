import { Box, useMediaQuery, useTheme } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import AdminCollapsibleSection from './AdminCollapsibleSection';
import AdminSectionCard from './AdminSectionCard';
import { AdminStatCardProps } from './AdminStatCard';
import AdminStatSection from './AdminStatSection';

export interface AdminFigures {
  dau: ReactNode;
  wau: ReactNode;
  mau: ReactNode;
  totalUsers: ReactNode;
  newUsersToday: ReactNode;
  newUsersThisWeek: ReactNode;
  newUsersThisMonth: ReactNode;
  activatedUsers: ReactNode;
  newTodayBadge?: AdminStatCardProps['badge'];
  activatedBadge: AdminStatCardProps['badge'];
}

export interface AdminDashboardLayoutProps {
  figures: AdminFigures;
  funnelChart: ReactNode;
  adoptionChart: ReactNode;
  retention: ReactNode;
  failures: ReactNode;
  actions: ReactNode;
  users: ReactNode;
  activity: ReactNode;
}

const AdminDashboardLayout = ({
  figures,
  funnelChart,
  adoptionChart,
  retention,
  failures,
  actions,
  users,
  activity,
}: AdminDashboardLayoutProps) => {
  const { t } = useTranslation('admin');
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  return (
    <>
      <AdminStatSection
        title={t('activity.title')}
        stats={[
          { label: t('activity.title'), value: figures.dau, sub: t('activity.sub') },
          { label: t('activity.wau'), value: figures.wau, sub: t('activity.wauSub') },
          { label: t('activity.mau'), value: figures.mau, sub: t('activity.mauSub') },
          { label: t('activity.total'), value: figures.totalUsers, sub: t('activity.totalSub') },
        ]}
      />
      <AdminStatSection
        title={t('users.sectionTitle')}
        stats={[
          {
            label: t('users.today'),
            value: figures.newUsersToday,
            sub: isDesktop ? t('users.todaySub') : undefined,
            badge: figures.newTodayBadge,
          },
          {
            label: t('users.thisWeek'),
            value: figures.newUsersThisWeek,
            sub: t('users.thisWeekSub'),
          },
          {
            label: t('users.thisMonth'),
            value: figures.newUsersThisMonth,
            sub: t('users.thisMonthSub'),
          },
          {
            label: t('users.activated'),
            value: figures.activatedUsers,
            badge: figures.activatedBadge,
          },
        ]}
      />

      {isDesktop ? (
        <Row spacing={2} sx={{ '& > *': { flex: 1 } }}>
          <AdminSectionCard title={t('funnel.title')}>{funnelChart}</AdminSectionCard>
          <AdminSectionCard title={t('adoption.title')}>{adoptionChart}</AdminSectionCard>
        </Row>
      ) : (
        <Column spacing={2}>
          <AdminCollapsibleSection title={t('funnel.title')} isOpenAtFirst={false}>
            {funnelChart}
          </AdminCollapsibleSection>
          <AdminCollapsibleSection title={t('adoption.title')} isOpenAtFirst={false}>
            {adoptionChart}
          </AdminCollapsibleSection>
        </Column>
      )}

      <AdminCollapsibleSection title={t('retention.title')} isOpenAtFirst={false}>
        {retention}
      </AdminCollapsibleSection>
      <AdminCollapsibleSection title={t('failures.title')} isOpenAtFirst={isDesktop}>
        {failures}
      </AdminCollapsibleSection>

      <Row justifyContent="center" spacing={1.5}>
        {actions}
      </Row>
      <Box sx={{ borderTop: 1, borderColor: 'divider' }} />

      {isDesktop ? (
        <>
          <AdminSectionCard title={t('allUsers.title')}>{users}</AdminSectionCard>
          <AdminSectionCard title={t('recent.title')}>{activity}</AdminSectionCard>
        </>
      ) : (
        <>
          <AdminCollapsibleSection title={t('allUsers.title')} isOpenAtFirst={false}>
            {users}
          </AdminCollapsibleSection>
          <AdminCollapsibleSection title={t('recent.title')} isOpenAtFirst>
            {activity}
          </AdminCollapsibleSection>
        </>
      )}
    </>
  );
};

export default AdminDashboardLayout;
