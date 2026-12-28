import { AdminUserDto } from '@/types/Admin';

export type UserSortKey = 'createdAt' | 'lastActiveAt' | 'totalTransactions';
export type SortDirection = 'asc' | 'desc';

export interface UserSort {
  key: UserSortKey;
  direction: SortDirection;
}

// Newest people first.
export const DEFAULT_USER_SORT: UserSort = { key: 'createdAt', direction: 'desc' };

export const USER_SORT_LABEL_KEYS: Record<UserSortKey, string> = {
  createdAt: 'allUsers.registered',
  totalTransactions: 'allUsers.transactions',
  lastActiveAt: 'allUsers.lastActive',
};

export const USER_SORT_KEYS = Object.keys(USER_SORT_LABEL_KEYS) as UserSortKey[];

const getSortValue = (user: AdminUserDto, key: UserSortKey): number => {
  if (key === 'totalTransactions') {
    return user.totalTransactions;
  }

  const isoDate = user[key];

  return isoDate ? new Date(isoDate).getTime() : 0;
};

export const sortUsers = (users: AdminUserDto[], { key, direction }: UserSort): AdminUserDto[] => {
  const sign = direction === 'asc' ? 1 : -1;

  return [...users].sort((a, b) => sign * (getSortValue(a, key) - getSortValue(b, key)));
};

export const getNextSort = (current: UserSort, key: UserSortKey): UserSort => {
  if (current.key !== key) {
    return { key, direction: 'desc' };
  }

  return { key, direction: current.direction === 'desc' ? 'asc' : 'desc' };
};
