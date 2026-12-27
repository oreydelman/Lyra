import { describe, expect, it } from 'vitest';

import { addSignups } from '@/pages/Admin/addSignups';
import { buildSignupDays, SIGNUP_DAY_COUNT } from '@/pages/Admin/signupDays';
import { countUserGroups, getUserGroup } from '@/pages/Admin/userGroups';
import { AdminUserDto, RecentActivityDto } from '@/types/Admin';

const NOW = new Date('2026-12-23T10:00:00Z');

const buildUser = (overrides: Partial<AdminUserDto>) =>
  ({
    id: 'user-1',
    name: 'Dana Test',
    email: 'dana@example.com',
    createdAt: '2026-12-01T10:00:00Z',
    totalTransactions: 0,
    hasCompletedOnboarding: true,
    analyticsConsent: 'accepted',
    isPremium: false,
    ...overrides,
  }) as AdminUserDto;

const buildEvent = (overrides: Partial<RecentActivityDto>): RecentActivityDto => ({
  userName: 'Noa Test',
  userAvatar: '',
  event: 'transaction_created',
  subjectId: null,
  createdAt: '2026-12-22T10:00:00Z',
  ...overrides,
});

describe('sign-ups per day', () => {
  it('ends with today and covers every day once', () => {
    const days = buildSignupDays([], NOW);

    expect(days).toHaveLength(SIGNUP_DAY_COUNT);
    expect(days.at(-1)?.key).toBe('2026-12-23');
    expect(new Set(days.map(day => day.key)).size).toBe(SIGNUP_DAY_COUNT);
  });

  it('counts a late-evening UTC sign-up on the next day in Israel', () => {
    const days = buildSignupDays([{ name: 'Dana', createdAt: '2026-12-22T22:30:00Z' }], NOW);

    expect(days.at(-1)?.names).toEqual(['Dana']);
  });
});

describe('sign-ups in recent activity', () => {
  it('places a sign-up by time among the recorded events', () => {
    const feed = addSignups(
      [buildEvent({}), buildEvent({ createdAt: '2026-12-20T10:00:00Z' })],
      [buildUser({ createdAt: '2026-12-21T10:00:00Z' })],
      false
    );

    expect(feed.map(item => item.event)).toEqual([
      'transaction_created',
      'user_created',
      'transaction_created',
    ]);
  });

  it('holds back sign-ups older than the loaded events while more can be loaded', () => {
    const olderUser = buildUser({ createdAt: '2026-12-01T10:00:00Z' });

    expect(addSignups([buildEvent({})], [olderUser], true)).toHaveLength(1);
    expect(addSignups([buildEvent({})], [olderUser], false)).toHaveLength(2);
  });

  it('does not repeat a sign-up that was recorded', () => {
    const recorded = buildEvent({ event: 'user_created', userName: 'Dana Test' });

    expect(addSignups([recorded], [buildUser({})], false)).toEqual([recorded]);
  });
});

describe('user groups', () => {
  it('leaves people who did not allow tracking out of active and stopped', () => {
    const user = buildUser({ totalTransactions: 5, analyticsConsent: 'rejected' });

    expect(getUserGroup(user, NOW)).toBeNull();
  });

  it('splits people with transactions by their last 30 days', () => {
    const recent = buildUser({ totalTransactions: 5, lastActiveAt: '2026-12-10T10:00:00Z' });
    const old = buildUser({ totalTransactions: 5, lastActiveAt: '2026-10-10T10:00:00Z' });

    expect(getUserGroup(recent, NOW)).toBe('active');
    expect(getUserGroup(old, NOW)).toBe('stopped');
  });

  it('counts every user in exactly one group', () => {
    const users = [
      buildUser({ totalTransactions: 5 }),
      buildUser({ totalTransactions: 2, analyticsConsent: 'rejected' }),
      buildUser({}),
      buildUser({ hasCompletedOnboarding: false }),
    ];

    expect(countUserGroups(users, 1).map(group => group.count)).toEqual([1, 1, 1, 1]);
  });
});
