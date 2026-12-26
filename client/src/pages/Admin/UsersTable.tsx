import { Avatar } from '@mui/material';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AdminUserDto } from '@/types/Admin';

import { LAZY_AVATAR_SLOT_PROPS } from './avatarImageProps';
import PremiumFilterToggle, { UserFilter } from './PremiumFilterToggle';
import { useAdminUsers } from './useAdminUsers';
import { formatDate, formatRelative, getInitials, USER_AVATAR_SIZE } from './userDisplay';
import UserPreviewDialog from './UserPreviewDialog';
import { DEFAULT_SORT } from './usersSort';
import UsersTableLayout, { SortDirection, SortKey } from './UsersTableLayout';
import UsersTableSkeleton from './UsersTableSkeleton';

const matchesSearch = (user: AdminUserDto, term: string): boolean => {
  const lower = term.toLowerCase();

  return user.name.toLowerCase().includes(lower) || user.email.toLowerCase().includes(lower);
};

const getSortValue = (user: AdminUserDto, key: SortKey): number => {
  if (key === 'totalTransactions') {
    return user.totalTransactions;
  }

  const iso = user[key];

  if (!iso) {
    return key === 'lastActiveAt' ? -Infinity : 0;
  }

  return new Date(iso).getTime();
};

const UsersTable = () => {
  const { t } = useTranslation('admin');
  const { data } = useAdminUsers();
  const [search, setSearch] = useState('');
  const [userFilter, setUserFilter] = useState<UserFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>(DEFAULT_SORT.key);
  const [sortDirection, setSortDirection] = useState<SortDirection>(DEFAULT_SORT.direction);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));

      return;
    }

    setSortKey(key);
    setSortDirection('desc');
  };

  const openUserPreview = (userId: string) => {
    setSelectedUserId(userId);
    setIsPreviewOpen(true);
  };

  const closeUserPreview = () => setIsPreviewOpen(false);

  const filtered = useMemo(() => {
    if (!data) {
      return [];
    }

    const term = search.trim();
    const inFilter = userFilter === 'premium' ? data.filter(u => u.isPremium) : data;
    const base = term ? inFilter.filter(u => matchesSearch(u, term)) : inFilter;

    const sorted = [...base].sort((a, b) => getSortValue(a, sortKey) - getSortValue(b, sortKey));

    if (sortDirection === 'desc') {
      sorted.reverse();
    }

    return sorted;
  }, [data, search, userFilter, sortKey, sortDirection]);

  if (!data) {
    return <UsersTableSkeleton />;
  }

  return (
    <>
      <UsersTableLayout
        count={t('allUsers.count', { count: filtered.length, total: data.length })}
        filterToggle={
          <PremiumFilterToggle
            value={userFilter}
            onChange={setUserFilter}
            premiumCount={data.filter(u => u.isPremium).length}
          />
        }
        search={search}
        onSearch={setSearch}
        sort={{ key: sortKey, direction: sortDirection }}
        onSort={toggleSort}
        rows={filtered.map(user => ({
          id: user.id,
          onClick: () => openUserPreview(user.id),
          avatar: (
            <Avatar
              src={user.picture || undefined}
              slotProps={LAZY_AVATAR_SLOT_PROPS}
              sx={{
                width: USER_AVATAR_SIZE,
                height: USER_AVATAR_SIZE,
                fontSize: 12,
                bgcolor: 'primary.main',
              }}
            >
              {getInitials(user.name)}
            </Avatar>
          ),
          name: user.name,
          email: user.email,
          registered: formatDate(user.createdAt),
          transactions: user.totalTransactions,
          lastActive: formatRelative(user.lastActiveAt),
        }))}
      />

      <UserPreviewDialog
        isOpen={isPreviewOpen}
        closeDialog={closeUserPreview}
        user={data.find(u => u.id === selectedUserId) ?? null}
      />
    </>
  );
};

export default UsersTable;
