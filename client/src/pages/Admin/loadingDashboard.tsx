import { Skeleton } from '@mui/material';

import ActivityFeedSkeleton from './ActivityFeedSkeleton';
import { AdminDashboardLayoutProps } from './AdminDashboardLayout';
import CopySnapshotButton from './CopySnapshotButton';
import DownloadBackupButton from './DownloadBackupButton';
import FunnelChartSkeleton from './FunnelChartSkeleton';
import { ADOPTION_ROWS, FUNNEL_ROWS } from './funnelRows';
import RetentionTableSkeleton from './RetentionTableSkeleton';
import UsersTableSkeleton from './UsersTableSkeleton';
import WhatFailedSkeleton from './WhatFailedSkeleton';

const figure = <Skeleton width={40} />;

// Everything the dashboard shows until its numbers arrive. Nothing here asks the server for data.
export const LOADING_DASHBOARD: AdminDashboardLayoutProps = {
  figures: {
    dau: figure,
    wau: figure,
    mau: figure,
    totalUsers: figure,
    newUsersToday: figure,
    newUsersThisWeek: figure,
    newUsersThisMonth: figure,
    activatedUsers: figure,
    activatedBadge: { text: <Skeleton width={20} />, color: 'action' },
  },
  funnelChart: <FunnelChartSkeleton rows={FUNNEL_ROWS} />,
  adoptionChart: <FunnelChartSkeleton rows={ADOPTION_ROWS} />,
  retention: <RetentionTableSkeleton />,
  failures: <WhatFailedSkeleton />,
  actions: (
    <>
      <Skeleton variant="rounded">
        <CopySnapshotButton />
      </Skeleton>
      <Skeleton variant="rounded">
        <DownloadBackupButton />
      </Skeleton>
    </>
  ),
  users: <UsersTableSkeleton />,
  activity: <ActivityFeedSkeleton />,
};
