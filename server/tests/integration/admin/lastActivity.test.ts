import { Types } from 'mongoose';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import AnalyticsEvent, { AnalyticsEventType } from '../../../src/models/AnalyticsEvent';
import User from '../../../src/models/User';
import { getAllUsers, getAnalytics } from '../../../src/services/adminService';
import * as analyticsService from '../../../src/services/analyticsService';
import { asUser } from '../helpers/api';
import { createUser, createWorld, seedTransaction, TestUser } from '../helpers/factories';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const ago = (ms: number) => new Date(Date.now() - ms);

const setConsent = (user: TestUser, analytics: 'accepted' | 'rejected') =>
  User.updateOne({ _id: user.id }, { $set: { 'consent.analytics': analytics } });

const setLastTransactionAt = (user: TestUser, at: Date) =>
  User.updateOne({ _id: user.id }, { $set: { 'activity.lastActiveAt': at } });

const createConsentedUser = async () => {
  const user = await createUser();
  await setConsent(user, 'accepted');

  return user;
};

// Written straight to the collection so createdAt can be set to the moment the event happened.
const insertEvent = (
  userId: string | null,
  createdAt: Date,
  event: AnalyticsEventType = 'recurring_created'
) =>
  AnalyticsEvent.collection.insertOne({
    event,
    userId: userId ? new Types.ObjectId(userId) : null,
    userName: '',
    userAvatar: '',
    subjectId: null,
    createdAt,
  });

// The shared setup turns event recording off, so a test about it turns it back on.
const recordRealEvents = async () => {
  const actual = await vi.importActual<typeof analyticsService>('../../../src/services/analyticsService');
  vi.mocked(analyticsService.track).mockImplementation(actual.track);
};

const lastActiveOf = async (user: TestUser) =>
  (await getAllUsers()).find(row => row.id === user.id)?.lastActiveAt;

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), AnalyticsEvent.deleteMany({})]);
});

afterEach(() => {
  vi.mocked(analyticsService.track).mockImplementation(async () => undefined);
});

describe('last activity in the admin users list', () => {
  it('is set for someone who only added a recurring expense', async () => {
    await recordRealEvents();
    const world = await createWorld();
    await setConsent(world, 'accepted');

    const res = await asUser(world.id).post('/api/recurring-templates', {
      name: 'Rent',
      amount: 4000,
      type: 'Expense',
      categoryId: world.expenseCategoryId,
      accountId: world.accountId,
      paymentMethodId: world.bankId,
      frequency: 'Monthly',
      dayOfMonth: 5,
      startDate: '2026-01-01',
    });

    expect(res.status).toBe(201);
    await vi.waitFor(async () => expect(await lastActiveOf(world)).toBeInstanceOf(Date), {
      timeout: 3000,
      interval: 50,
    });
  });

  it('comes from events that were recorded before, using the newest one', async () => {
    const user = await createConsentedUser();
    const newest = ago(2 * HOUR_MS);
    await insertEvent(user.id, ago(3 * DAY_MS), 'first_transaction_started');
    await insertEvent(user.id, newest);
    await insertEvent(user.id, ago(DAY_MS), 'budget_created');

    expect(await lastActiveOf(user)).toEqual(newest);
  });

  it('shows whichever is later, the last event or the last added transaction', async () => {
    const lateEvent = await createConsentedUser();
    const lateTransaction = await createConsentedUser();
    const earlier = ago(2 * DAY_MS);
    const later = ago(HOUR_MS);
    await setLastTransactionAt(lateEvent, earlier);
    await insertEvent(lateEvent.id, later);
    await setLastTransactionAt(lateTransaction, later);
    await insertEvent(lateTransaction.id, earlier);

    expect(await lastActiveOf(lateEvent)).toEqual(later);
    expect(await lastActiveOf(lateTransaction)).toEqual(later);
  });

  it('stays empty for someone who withdrew analytics consent or never did anything', async () => {
    const withdrawn = await createUser();
    const quiet = await createConsentedUser();
    await setConsent(withdrawn, 'rejected');
    await insertEvent(withdrawn.id, ago(HOUR_MS));

    expect(await lastActiveOf(withdrawn)).toBeUndefined();
    expect(await lastActiveOf(quiet)).toBeUndefined();
  });
});

describe('monthly active people who have transactions', () => {
  it('leaves out active people without transactions and people who stopped', async () => {
    const adding = await createWorld();
    const stopped = await createWorld();
    const onlyLooking = await createConsentedUser();
    await Promise.all(
      [adding, stopped].map(({ id, workspaceId, accountId }) =>
        seedTransaction({
          userId: id,
          workspaceId,
          accountId,
          type: 'Expense',
          amountCents: 1000,
          date: '2026-01-01',
        })
      )
    );
    await setLastTransactionAt(adding, ago(DAY_MS));
    await setLastTransactionAt(stopped, ago(40 * DAY_MS));
    await insertEvent(onlyLooking.id, ago(DAY_MS));

    const { mau, monthlyActiveWithTransactions, usersWithTransactions } = await getAnalytics();

    expect({ mau, monthlyActiveWithTransactions, usersWithTransactions }).toEqual({
      mau: 2,
      monthlyActiveWithTransactions: 1,
      usersWithTransactions: 2,
    });
  });
});

describe('daily, weekly and monthly active users', () => {
  it('count people by their events, each person once', async () => {
    const today = await createConsentedUser();
    const thisWeek = await createConsentedUser();
    const thisMonth = await createConsentedUser();
    const longAgo = await createConsentedUser();
    await insertEvent(today.id, ago(HOUR_MS));
    await insertEvent(today.id, ago(2 * HOUR_MS), 'budget_created');
    await setLastTransactionAt(today, ago(HOUR_MS));
    await insertEvent(thisWeek.id, ago(3 * DAY_MS));
    await insertEvent(thisMonth.id, ago(20 * DAY_MS));
    await insertEvent(longAgo.id, ago(40 * DAY_MS));

    const { dau, wau, mau } = await getAnalytics();

    expect({ dau, wau, mau }).toEqual({ dau: 1, wau: 2, mau: 3 });
  });

  it('still count someone without analytics consent who added a transaction', async () => {
    const user = await createUser();
    await setLastTransactionAt(user, ago(HOUR_MS));

    expect((await getAnalytics()).dau).toBe(1);
  });

  it('do not count a deleted account, whose deletion is itself an event', async () => {
    const deletedUserId = new Types.ObjectId().toString();
    await insertEvent(deletedUserId, ago(HOUR_MS), 'user_deleted');
    await insertEvent(null, ago(HOUR_MS));

    expect((await getAnalytics()).dau).toBe(0);
  });
});
