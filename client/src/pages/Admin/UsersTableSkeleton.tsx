import { Skeleton } from '@mui/material';

import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';

import { DEFAULT_USER_SORT } from './sortUsers';
import { ACTIVITY_AVATAR_SIZE, USER_IDENTITY_ROW } from './styles';
import UsersTableLayout from './UsersTableLayout';

interface UsersTableSkeletonProps {
  rowCount: number;
}

const UsersTableSkeleton = ({ rowCount }: UsersTableSkeletonProps) => (
  <UsersTableLayout
    sort={DEFAULT_USER_SORT}
    rows={Array.from({ length: rowCount }, (_, index) => ({
      id: String(index),
      cells: {
        user: (
          <ListRowSkeleton
            {...USER_IDENTITY_ROW}
            icon={
              <Skeleton
                variant="circular"
                width={ACTIVITY_AVATAR_SIZE}
                height={ACTIVITY_AVATAR_SIZE}
                sx={{ flexShrink: 0 }}
              />
            }
            subtitleWidth={144}
          />
        ),
        createdAt: <Skeleton width={72} />,
        totalTransactions: <Skeleton width={24} />,
        lastActiveAt: <Skeleton width={56} />,
      },
    }))}
  />
);

export default UsersTableSkeleton;
