import { useMemo, useState } from 'react';

import { AdminUserDto } from '@/types/Admin';

import { DEFAULT_USER_SORT, getNextSort, sortUsers, UserSortKey } from './sortUsers';
import { getUserGroup, UserGroupKey } from './userGroups';

export const INITIAL_USER_COUNT = 10;
const USERS_PER_REVEAL = 20;

const matchesSearch = ({ name, email }: AdminUserDto, term: string) =>
  name.toLowerCase().includes(term) || email.toLowerCase().includes(term);

export const useUserList = (users: AdminUserDto[]) => {
  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<UserGroupKey | null>(null);
  const [isPremiumOnly, setIsPremiumOnly] = useState(false);
  const [sort, setSort] = useState(DEFAULT_USER_SORT);
  const [visibleCount, setVisibleCount] = useState(INITIAL_USER_COUNT);

  const usersInGroup = useMemo(() => {
    const now = new Date();

    return selectedGroup ? users.filter(user => getUserGroup(user, now) === selectedGroup) : users;
  }, [users, selectedGroup]);

  const matchingUsers = useMemo(() => {
    const term = search.trim().toLowerCase();

    const matching = usersInGroup.filter(
      user => (!isPremiumOnly || user.isPremium) && matchesSearch(user, term)
    );

    return sortUsers(matching, sort);
  }, [usersInGroup, isPremiumOnly, search, sort]);

  const showFromStart = () => setVisibleCount(INITIAL_USER_COUNT);

  const changeSearch = (value: string) => {
    setSearch(value);
    showFromStart();
  };

  const toggleGroup = (group: UserGroupKey) => {
    setSelectedGroup(current => (current === group ? null : group));
    showFromStart();
  };

  const togglePremiumOnly = () => {
    setIsPremiumOnly(current => !current);
    showFromStart();
  };

  return {
    visibleUsers: matchingUsers.slice(0, visibleCount),
    hasMoreUsers: matchingUsers.length > visibleCount,
    listedGroupCount: usersInGroup.length,
    search,
    changeSearch,
    selectedGroup,
    toggleGroup,
    isPremiumOnly,
    togglePremiumOnly,
    sort,
    changeSort: (key: UserSortKey) => setSort(current => getNextSort(current, key)),
    showMoreUsers: () => setVisibleCount(current => current + USERS_PER_REVEAL),
  };
};
