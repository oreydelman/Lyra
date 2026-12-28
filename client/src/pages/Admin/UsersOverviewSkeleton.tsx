import { Card, Skeleton } from '@mui/material';

import SignupsChartSkeleton from './SignupsChartSkeleton';
import { getOverviewCardStyle } from './styles';
import UserTotals from './UserTotals';

const figure = <Skeleton width={28} />;

const UsersOverviewSkeleton = () => (
  <Card aria-busy sx={getOverviewCardStyle()}>
    <UserTotals
      total={<Skeleton width={112} />}
      today={figure}
      thisWeek={figure}
      thisMonth={figure}
    />
    <SignupsChartSkeleton />
  </Card>
);

export default UsersOverviewSkeleton;
