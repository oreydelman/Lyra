import { useTranslation } from 'react-i18next';

import { AnalyticsOverviewDto } from '@/types/Admin';

import { AdminStatCardProps } from './AdminStatCard';
import { useIsAdminDesktop } from './useIsAdminDesktop';

const formatPercent = (part: number, whole: number) =>
  whole > 0 ? `${Math.round((part / whole) * 100)}%` : '0%';

export const useAdminStats = () => {
  const { t } = useTranslation('admin');
  const isDesktop = useIsAdminDesktop();

  const buildActivityStats = (data: AnalyticsOverviewDto): AdminStatCardProps[] => [
    { label: t('activity.title'), value: data.dau, sub: t('activity.sub') },
    { label: t('activity.wau'), value: data.wau, sub: t('activity.wauSub') },
    { label: t('activity.mau'), value: data.mau, sub: t('activity.mauSub') },
    { label: t('activity.total'), value: data.totalUsers, sub: t('activity.totalSub') },
  ];

  const buildUserStats = (data: AnalyticsOverviewDto): AdminStatCardProps[] => [
    {
      label: t('users.today'),
      value: data.newUsersToday,
      sub: isDesktop ? t('users.todaySub') : undefined,
      badge:
        data.newUsersToday > 0
          ? { text: t('users.badge', { count: data.newUsersToday }), color: 'success' }
          : undefined,
    },
    { label: t('users.thisWeek'), value: data.newUsersThisWeek, sub: t('users.thisWeekSub') },
    { label: t('users.thisMonth'), value: data.newUsersThisMonth, sub: t('users.thisMonthSub') },
    {
      label: t('users.activated'),
      value: data.activatedUsers,
      badge: { text: formatPercent(data.activatedUsers, data.totalUsers), color: 'success' },
    },
  ];

  return { buildActivityStats, buildUserStats };
};
