import { AdminUserDto } from '@/types/Admin';

export const USER_GROUP_KEYS = ['active', 'stopped', 'noTransactions', 'notOnboarded'] as const;

export type UserGroupKey = (typeof USER_GROUP_KEYS)[number];

export interface UserGroup {
  key: UserGroupKey;
  count: number;
}

const ACTIVE_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

const isRecentlyActive = ({ lastActiveAt }: AdminUserDto, now: Date) =>
  lastActiveAt !== undefined &&
  now.getTime() - new Date(lastActiveAt).getTime() <= ACTIVE_WINDOW_MS;

// Null means the person did not allow tracking, so the server hides when they were last active.
export const getUserGroup = (user: AdminUserDto, now: Date): UserGroupKey | null => {
  if (user.totalTransactions === 0) {
    return user.hasCompletedOnboarding ? 'noTransactions' : 'notOnboarded';
  }

  if (user.analyticsConsent !== 'accepted') {
    return null;
  }

  return isRecentlyActive(user, now) ? 'active' : 'stopped';
};

// The server counts active people across everyone, including those whose last activity it hides,
// so active and stopped are counted from its total and not from the people we can name.
export const countUserGroups = (
  users: AdminUserDto[],
  activeWithTransactions: number
): UserGroup[] => {
  const withTransactions = users.filter(user => user.totalTransactions > 0).length;
  const withoutTransactions = users.filter(user => user.totalTransactions === 0);
  const noTransactions = withoutTransactions.filter(user => user.hasCompletedOnboarding).length;
  const active = Math.min(activeWithTransactions, withTransactions);

  return [
    { key: 'active', count: active },
    { key: 'stopped', count: withTransactions - active },
    { key: 'noTransactions', count: noTransactions },
    { key: 'notOnboarded', count: withoutTransactions.length - noTransactions },
  ];
};
