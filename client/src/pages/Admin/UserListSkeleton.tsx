import { Divider, Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';

import { USER_ROW, USER_ROW_AVATAR_SIZE } from './styles';

interface UserListSkeletonProps {
  rowCount: number;
}

const UserListSkeleton = ({ rowCount }: UserListSkeletonProps) => (
  <Column divider={<Divider />}>
    {Array.from({ length: rowCount }, (_, index) => (
      <ListRowSkeleton
        key={index}
        {...USER_ROW}
        icon={
          <Skeleton
            variant="circular"
            width={USER_ROW_AVATAR_SIZE}
            height={USER_ROW_AVATAR_SIZE}
            sx={{ flexShrink: 0 }}
          />
        }
        subtitleWidth={144}
        endAction={<Skeleton width={56} />}
      />
    ))}
  </Column>
);

export default UserListSkeleton;
