import { CardGridSkeleton } from '@oreydelman/myui/ui';

import { ACCOUNT_GRID_COLUMNS } from '@/pages/Accounts/components/AccountsGrid';

const AccountsSkeleton = () => (
  <CardGridSkeleton count={6} cardHeight={176} columns={ACCOUNT_GRID_COLUMNS} />
);

export default AccountsSkeleton;
