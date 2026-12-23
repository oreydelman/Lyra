import { Types } from 'mongoose';
import { beforeEach, describe, expect, it } from 'vitest';

import Category from '../../../src/models/Category';
import DailyActivity from '../../../src/models/DailyActivity';
import RecurringTemplate from '../../../src/models/RecurringTemplate';
import Transaction from '../../../src/models/Transaction';
import User from '../../../src/models/User';
import { aggregateUserRetention } from '../../../src/repositories/retentionRepository';
import { getAnalytics } from '../../../src/services/adminService';
import { asUser } from '../helpers/api';
import { createUser, TestUser } from '../helpers/factories';

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = new Date('2026-12-20T12:00:00.000Z');
const SIGNUP = new Date(NOW.getTime() - 10 * DAY_MS);

const daysAfterSignup = (days: number) => new Date(SIGNUP.getTime() + days * DAY_MS);

const signUpTenDaysAgo = async (): Promise<TestUser> => {
  const user = await createUser();
  await User.collection.updateOne({ _id: new Types.ObjectId(user.id) }, { $set: { createdAt: SIGNUP } });

  return user;
};

// Written straight to the collection so createdAt can be set to the day the row appeared.
const insertTransaction = (user: TestUser, createdAt: Date, extra: Record<string, unknown> = {}) =>
  Transaction.collection.insertOne({
    type: 'Expense',
    amount: -1000,
    date: createdAt,
    userId: new Types.ObjectId(user.id),
    workspaceId: new Types.ObjectId(user.workspaceId),
    source: 'manual',
    createdAt,
    ...extra,
  });

const insertNightlyRecurringRows = async (user: TestUser) => {
  const templateId = new Types.ObjectId();

  for (let day = 1; day <= 9; day++) {
    await insertTransaction(user, daysAfterSignup(day), { templateId });
  }
};

const createRules = (user: TestUser, count: number) =>
  RecurringTemplate.insertMany(
    Array.from({ length: count }, () => ({
      userId: new Types.ObjectId(user.id),
      workspaceId: new Types.ObjectId(user.workspaceId),
      frequency: 'Monthly',
      dayOfMonth: 1,
      startDate: SIGNUP,
      type: 'Expense',
      amount: -1000,
    }))
  );

const onlyRetentionRow = async () => {
  const rows = await aggregateUserRetention(NOW);

  expect(rows).toHaveLength(1);

  return rows[0];
};

beforeEach(async () => {
  await Promise.all(
    [User, Transaction, DailyActivity, RecurringTemplate, Category].map(model => model.deleteMany({}))
  );
});

describe('retention ignores rows the nightly recurring job writes', () => {
  it('does not count someone who left as retained, even with nightly recurring rows', async () => {
    const user = await signUpTenDaysAgo();
    await insertTransaction(user, SIGNUP);
    await insertNightlyRecurringRows(user);

    const row = await onlyRetentionRow();

    expect(row.d1).toBe(false);
    expect(row.d7).toBe(false);
    expect(row.activationDepth).toBe(false);
  });

  it('counts someone who added a transaction on a later day as retained', async () => {
    const user = await signUpTenDaysAgo();
    await insertTransaction(user, SIGNUP);
    await insertTransaction(user, daysAfterSignup(3));
    await insertNightlyRecurringRows(user);

    const row = await onlyRetentionRow();

    expect(row.d1).toBe(true);
    expect(row.d7).toBe(true);
    expect(row.activationDepth).toBe(true);
  });

  it('counts someone who only opened the app on a later day as retained', async () => {
    const user = await signUpTenDaysAgo();
    await insertNightlyRecurringRows(user);
    await DailyActivity.create({ userId: new Types.ObjectId(user.id), date: '2026-12-15' });

    const row = await onlyRetentionRow();

    expect(row.d1).toBe(true);
    expect(row.d7).toBe(true);
  });

  it('keeps the D1 and D7 windows as they were: a return on day 8 counts for D1 but not D7', async () => {
    const user = await signUpTenDaysAgo();
    await insertTransaction(user, daysAfterSignup(8));

    const row = await onlyRetentionRow();

    expect(row.d1).toBe(true);
    expect(row.d7).toBe(false);
  });
});

describe('admin funnel and feature adoption count people', () => {
  it('counts one person with 10 recurring rules as 1', async () => {
    const heavy = await createUser();
    const light = await createUser();
    await createRules(heavy, 10);
    await createRules(light, 1);

    const analytics = await getAnalytics();

    expect(analytics.usersWithRecurring).toBe(2);
  });

  it('counts people who imported, not import rows or batches', async () => {
    const importer = await createUser();
    const manual = await createUser();
    const firstBatch = new Types.ObjectId();
    const secondBatch = new Types.ObjectId();

    for (const batch of [firstBatch, firstBatch, secondBatch]) {
      await insertTransaction(importer, NOW, { importBatchId: batch, source: 'csv' });
    }
    await insertTransaction(manual, NOW);

    const analytics = await getAnalytics();

    expect(analytics.usersWithImports).toBe(1);
    expect(analytics.usersWithTransactions).toBe(2);
  });

  it('counts people with a category they made, not the default ones', async () => {
    const maker = await createUser();
    const other = await createUser();
    const scope = (user: TestUser) => ({
      userId: new Types.ObjectId(user.id),
      workspaceId: new Types.ObjectId(user.workspaceId),
      type: 'Expense',
      color: '#000000',
      icon: 'x',
    });
    await Category.create([
      { ...scope(maker), name: 'Pets' },
      { ...scope(maker), name: 'Hobbies' },
      { ...scope(other), name: 'Housing', key: 'housing' },
    ]);

    const analytics = await getAnalytics();

    expect(analytics.usersWithCustomCategories).toBe(1);
  });

  it('does not count someone who only created a goal, which makes its own savings category', async () => {
    const saver = await createUser();
    const res = await asUser(saver.id).post('/api/goals', {
      name: 'Vacation',
      targetAmount: 5000,
      targetDate: '2028-06-01',
      initialAmount: 0,
    });

    expect(res.status).toBe(201);

    const analytics = await getAnalytics();

    expect(analytics.usersWithCustomCategories).toBe(0);
  });
});
