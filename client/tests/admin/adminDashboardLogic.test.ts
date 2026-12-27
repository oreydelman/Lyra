import { describe, expect, it } from 'vitest';

import { addSignups } from '@/pages/Admin/addSignups';
import {
  buildSignupDays,
  countSignups,
  DAYS_IN_MONTH,
  DAYS_IN_WEEK,
  getSignupWindow,
} from '@/pages/Admin/signupDays';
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
  it('covers every day once, from the first sign-up until today', () => {
    // The range crosses the change to winter time on October 25.
    const days = buildSignupDays([{ name: 'Dana', createdAt: '2026-10-20T10:00:00Z' }], NOW);

    expect(days[0]).toEqual({ key: '2026-10-20', names: ['Dana'] });
    expect(days.at(-1)?.key).toBe('2026-12-23');
    expect(days).toHaveLength(65);
    expect(new Set(days.map(day => day.key)).size).toBe(65);
  });

  it('covers a full month when nobody joined yet', () => {
    expect(buildSignupDays([], NOW)).toHaveLength(DAYS_IN_MONTH);
  });

  it('counts the week by the same seven days the chart shows', () => {
    const days = buildSignupDays(
      [
        { name: 'In', createdAt: '2026-12-17T01:00:00Z' },
        { name: 'Out', createdAt: '2026-12-16T21:00:00Z' },
      ],
      NOW
    );
    const { days: shownDays } = getSignupWindow(days, DAYS_IN_WEEK, 0);

    expect(countSignups(days, DAYS_IN_WEEK)).toBe(1);
    expect(countSignups(shownDays, DAYS_IN_WEEK)).toBe(1);
    expect(countSignups(days, DAYS_IN_MONTH)).toBe(2);
  });

  it('moves back window by window and keeps the oldest one full', () => {
    const days = buildSignupDays([], NOW);

    expect(getSignupWindow(days, 14, 0).days.at(-1)?.key).toBe('2026-12-23');
    expect(getSignupWindow(days, 14, 14).days.at(-1)?.key).toBe('2026-12-09');

    const oldest = getSignupWindow(days, 14, 28);

    expect(oldest.days).toHaveLength(14);
    expect(oldest.days[0].key).toBe(days[0].key);
    expect(oldest.hasOlder).toBe(false);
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
