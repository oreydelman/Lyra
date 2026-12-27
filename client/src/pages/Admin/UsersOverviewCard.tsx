import { Card } from '@mui/material';
import { ErrorState } from '@oreydelman/myui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { AnalyticsOverviewDto } from '@/types/Admin';

import { buildSignupDays, countSignups, DAYS_IN_MONTH, DAYS_IN_WEEK } from './signupDays';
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

  // The server counts back from this minute on its own clock; the chart uses Israel's days, and the
  // numbers beside it must agree with its bars.
  const countNewUsers = (dayCount: number, serverCount: number) =>
    signupDays ? countSignups(signupDays, dayCount) : serverCount;

  return (
    <Card sx={getOverviewCardStyle()}>
      <UserTotals
        total={overview.totalUsers}
        today={countNewUsers(1, overview.newUsersToday)}
        thisWeek={countNewUsers(DAYS_IN_WEEK, overview.newUsersThisWeek)}
        thisMonth={countNewUsers(DAYS_IN_MONTH, overview.newUsersThisMonth)}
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
