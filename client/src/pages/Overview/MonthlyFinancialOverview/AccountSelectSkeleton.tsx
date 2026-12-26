import { Skeleton } from '@mui/material';

import { ACCOUNT_SELECT_SIZE } from '@/pages/Overview/MonthlyFinancialOverview/styles';

const AccountSelectSkeleton = () => (
  <Skeleton variant="rounded" sx={{ ...ACCOUNT_SELECT_SIZE, minWidth: 0 }} />
);

export default AccountSelectSkeleton;
