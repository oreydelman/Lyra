import { Card } from '@mui/material';
import { ErrorState } from '@oreydelman/myui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { AnalyticsOverviewDto } from '@/types/Admin';

import { buildSignupDays } from './signupDays';
import SignupsChart from './SignupsChart';
import { getOverviewCardStyle } from './styles';
import { useAdminUsers } from './useAdminUsers';
import UsersOverviewSkeleton from './UsersOverviewSkeleton';
import UserTotals from './UserTotals';

interface UsersOverviewCardProps {
  overview?: AnalyticsOverviewDto;
}

const UsersOverviewCard = ({ overview }: UsersOverviewCardProps) => {
  const { t } = useTranslation('admin');
  const { data: users, isLoading, dataUpdatedAt, refetch } = useAdminUsers();

  const signupDays = useMemo(
    () => (users ? buildSignupDays(users, new Date(dataUpdatedAt)) : null),
    [users, dataUpdatedAt]
  );

  if (!overview || isLoading) {
    return <UsersOverviewSkeleton />;
  }

  // The server counts "today" on its own clock; the chart uses Israel's day, and both must agree.
  const newToday = signupDays?.at(-1)?.names.length ?? overview.newUsersToday;

  return (
    <Card sx={getOverviewCardStyle()}>
      <UserTotals
        total={overview.totalUsers}
        today={newToday}
        thisWeek={overview.newUsersThisWeek}
        thisMonth={overview.newUsersThisMonth}
      />
      {signupDays ? (
        <SignupsChart days={signupDays} />
      ) : (
        <ErrorState message={t('allUsers.error')} onRetry={refetch} />
      )}
    </Card>
  );
};

export default UsersOverviewCard;
