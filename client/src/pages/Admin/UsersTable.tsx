import { AdminUserDto } from '@/types/Admin';

import { UserSort, UserSortKey } from './sortUsers';
import { formatDate, formatRelative } from './userDisplay';
import UserIdentity from './UserIdentity';
import UsersTableLayout from './UsersTableLayout';

interface UsersTableProps {
  users: AdminUserDto[];
  sort: UserSort;
  onSortChange: (key: UserSortKey) => void;
  onOpenUser: (userId: string) => void;
}

const UsersTable = ({ users, sort, onSortChange, onOpenUser }: UsersTableProps) => (
  <UsersTableLayout
    sort={sort}
    onSortChange={onSortChange}
    rows={users.map(user => ({
      id: user.id,
      onClick: () => onOpenUser(user.id),
      cells: {
        user: <UserIdentity user={user} />,
        createdAt: formatDate(user.createdAt),
        totalTransactions: user.totalTransactions,
        lastActiveAt: formatRelative(user.lastActiveAt),
      },
    }))}
  />
);

export default UsersTable;
