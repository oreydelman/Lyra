import { Skeleton } from '@mui/material';

import PremiumFilterToggle from './PremiumFilterToggle';
import { USER_AVATAR_SIZE } from './userDisplay';
import { DEFAULT_SORT } from './usersSort';
import UsersTableLayout from './UsersTableLayout';

// Enough rows to fill the table's full height.
const ROW_COUNT = 14;

const UsersTableSkeleton = () => (
  <UsersTableLayout
    count={<Skeleton width={96} />}
    filterToggle={<PremiumFilterToggle value="all" />}
    sort={DEFAULT_SORT}
    rows={Array.from({ length: ROW_COUNT }, (_, index) => ({
      id: String(index),
      avatar: <Skeleton variant="circular" width={USER_AVATAR_SIZE} height={USER_AVATAR_SIZE} />,
      name: <Skeleton width={96} />,
      email: <Skeleton width={144} />,
      registered: <Skeleton width={64} />,
      transactions: <Skeleton width={24} sx={{ mx: 'auto' }} />,
      lastActive: <Skeleton width={56} />,
    }))}
  />
);

export default UsersTableSkeleton;
