import { SectionCard } from '@oreydelman/myui';
import { ScrollableColumn } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { DEFAULT_USER_SORT } from './sortUsers';
import { getUsersListStyle } from './styles';
import UserGroupsSkeleton from './UserGroupsSkeleton';
import UserListSkeleton from './UserListSkeleton';
import UserSortMenu from './UserSortMenu';
import UsersTableSkeleton from './UsersTableSkeleton';
import UsersToolbar from './UsersToolbar';
import { INITIAL_USER_COUNT } from './useUserList';

interface UsersCardSkeletonProps {
  hasRoomForTable: boolean;
}

const UsersCardSkeleton = ({ hasRoomForTable }: UsersCardSkeletonProps) => {
  const { t } = useTranslation('admin');

  return (
    <SectionCard title={t('allUsers.title')} aria-busy inert>
      <UserGroupsSkeleton />
      <UsersToolbar sortMenu={!hasRoomForTable && <UserSortMenu sort={DEFAULT_USER_SORT} />} />
      <ScrollableColumn sx={getUsersListStyle()}>
        {hasRoomForTable ? (
          <UsersTableSkeleton rowCount={INITIAL_USER_COUNT} />
        ) : (
          <UserListSkeleton rowCount={INITIAL_USER_COUNT} />
        )}
      </ScrollableColumn>
    </SectionCard>
  );
};

export default UsersCardSkeleton;
