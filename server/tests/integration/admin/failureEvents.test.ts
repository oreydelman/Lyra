import { IMPORT_FAILURE_REASONS } from '@lyra/shared';
import { Types } from 'mongoose';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import AnalyticsEvent from '../../../src/models/AnalyticsEvent';
import RecurringTemplate from '../../../src/models/RecurringTemplate';
import Transaction from '../../../src/models/Transaction';
import User from '../../../src/models/User';
import * as analyticsEventRepository from '../../../src/repositories/analyticsEventRepository';
import { asUser } from '../helpers/api';
import { addMember, createUser, TestUser } from '../helpers/factories';

const setConsent = (user: TestUser, analytics: 'accepted' | 'rejected' | 'pending') =>
  User.updateOne({ _id: user.id }, { $set: { 'consent.analytics': analytics } });

const createTrackedUser = async () => {
  const user = await createUser();
  await setConsent(user, 'accepted');

  return user;
};

const eventsOf = (user: TestUser) => AnalyticsEvent.find({ userId: new Types.ObjectId(user.id) }).lean();

// Events are written in the background after the response, so tests wait for them to land.
const waitForEvents = async (user: TestUser, count: number) =>
  vi.waitFor(
    async () => {
      const events = await eventsOf(user);
      expect(events).toHaveLength(count);

      return events;
    },
    { timeout: 3000, interval: 50 }
  );

const settle = () => new Promise(resolve => setTimeout(resolve, 300));

const insertTransaction = (user: TestUser, workspaceId = user.workspaceId) =>
  Transaction.collection.insertOne({
    type: 'Expense',
    amount: -1000,
    date: new Date(),
    userId: new Types.ObjectId(user.id),
    workspaceId: new Types.ObjectId(workspaceId),
    source: 'manual',
    createdAt: new Date(),
  });

const startFirstTransaction = (user: TestUser, entry = 'transaction_form') =>
  asUser(user.id).post('/api/analytics/first-transaction-started', { entry });

beforeEach(async () => {
  await Promise.all([AnalyticsEvent.deleteMany({}), Transaction.deleteMany({}), RecurringTemplate.deleteMany({})]);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('import failed', () => {
  it.each(IMPORT_FAILURE_REASONS)('records the reason %s and nothing about the file', async reason => {
    const user = await createTrackedUser();

    const res = await asUser(user.id).post('/api/analytics/import-failed', {
      reason,
      fileName: 'bank-statement-dana.xlsx',
      columns: ['תאריך', 'סכום'],
      amount: 1234,
    });

    expect(res.status).toBe(200);
    const [event] = await waitForEvents(user, 1);
    expect(event.event).toBe('import_failed');
    expect(event.subjectId).toBe(reason);
    expect(JSON.stringify(event)).not.toMatch(/dana|xlsx|תאריך|1234/);
  });

  it('rejects a reason that is not on the list, and records nothing', async () => {
    const user = await createTrackedUser();

    const res = await asUser(user.id).post('/api/analytics/import-failed', { reason: 'my-file.pdf' });

    expect(res.status).toBe(400);
    await settle();
    expect(await eventsOf(user)).toHaveLength(0);
  });
});

describe('first transaction started', () => {
  it('is recorded only once per person', async () => {
    const user = await createTrackedUser();

    await startFirstTransaction(user, 'import_page');
    await waitForEvents(user, 1);
    await startFirstTransaction(user);
    await startFirstTransaction(user);
    await settle();

    const events = await eventsOf(user);
    expect(events).toHaveLength(1);
    expect(events[0].subjectId).toBe('import_page');
  });

  it('is not recorded for someone who already created a transaction', async () => {
    const user = await createTrackedUser();
    await insertTransaction(user);

    await startFirstTransaction(user);
    await settle();

    expect(await eventsOf(user)).toHaveLength(0);
  });

  it('is not recorded for someone who already created a recurring rule', async () => {
    const user = await createTrackedUser();
    await RecurringTemplate.create({
      userId: new Types.ObjectId(user.id),
      workspaceId: new Types.ObjectId(user.workspaceId),
      frequency: 'Monthly',
      dayOfMonth: 1,
      startDate: new Date(),
      type: 'Expense',
      amount: -1000,
    });

    await startFirstTransaction(user);
    await settle();

    expect(await eventsOf(user)).toHaveLength(0);
  });

  it('counts a partner by what they created, not by what the household already has', async () => {
    const owner = await createTrackedUser();
    const partner = await createTrackedUser();
    await addMember(owner.workspaceId, partner.id, 'member');
    await insertTransaction(owner);

    await startFirstTransaction(partner);

    const [event] = await waitForEvents(partner, 1);
    expect(event.event).toBe('first_transaction_started');
  });
});

describe('app crashed', () => {
  it('saves the page without ids and a cleaned, short error description', async () => {
    const user = await createTrackedUser();

    await asUser(user.id).post('/api/analytics/app-crashed', {
      page: '/transactions/64b7f0c2a1b2c3d4e5f60718',
      description: `TypeError: amount 4520 for dana@example.com in קניות ${'x'.repeat(300)}`,
    });

    const [event] = await waitForEvents(user, 1);
    const [page, description] = event.subjectId!.split(' | ');
    expect(page).toBe('/transactions/:id');
    expect(description.startsWith('TypeError: amount for in x')).toBe(true);
    expect(description.length).toBeLessThanOrEqual(150);
    expect(event.subjectId).not.toMatch(/\d|@|[\u0590-\u05FF]/);
  });
});

describe('people who did not accept tracking', () => {
  it.each(['rejected', 'pending'] as const)('create no events when consent is %s', async consent => {
    const user = await createUser();
    await setConsent(user, consent);

    await asUser(user.id).post('/api/analytics/import-failed', { reason: 'too_big' });
    await startFirstTransaction(user);
    await asUser(user.id).post('/api/analytics/app-crashed', { page: '/overview', description: 'Error: boom' });
    await settle();

    expect(await eventsOf(user)).toHaveLength(0);
  });
});

describe('when writing the event fails', () => {
  it('still answers at once and does not fail the request', async () => {
    const user = await createTrackedUser();
    vi.spyOn(analyticsEventRepository, 'insertEvent').mockRejectedValue(new Error('db down'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const responses = await Promise.all([
      asUser(user.id).post('/api/analytics/import-failed', { reason: 'save_failed' }),
      startFirstTransaction(user),
      asUser(user.id).post('/api/analytics/app-crashed', { page: '/overview', description: 'Error: boom' }),
    ]);

    expect(responses.map(res => res.status)).toEqual([200, 200, 200]);
    await settle();
    expect(console.error).toHaveBeenCalled();
  });
});

describe('the admin What failed report', () => {
  const createAdmin = async () => {
    const admin = await createUser();
    await User.updateOne({ _id: admin.id }, { role: 'admin' });

    return admin;
  };

  it('shows people next to events, and who started but never saved', async () => {
    const admin = await createAdmin();
    const [dana, noa, saver] = await Promise.all([createTrackedUser(), createTrackedUser(), createTrackedUser()]);

    await asUser(dana.id).post('/api/analytics/import-failed', { reason: 'wrong_type_pdf' });
    await asUser(dana.id).post('/api/analytics/import-failed', { reason: 'wrong_type_pdf' });
    await asUser(noa.id).post('/api/analytics/import-failed', { reason: 'wrong_type_pdf' });
    await asUser(noa.id).post('/api/analytics/import-failed', { reason: 'too_big' });
    await asUser(dana.id).post('/api/analytics/app-crashed', { page: '/budgets/12', description: 'Error: a' });
    await asUser(dana.id).post('/api/analytics/app-crashed', { page: '/budgets/34', description: 'Error: b' });
    await Promise.all([startFirstTransaction(dana), startFirstTransaction(noa), startFirstTransaction(saver)]);
    await waitForEvents(dana, 5);
    await waitForEvents(noa, 3);
    await waitForEvents(saver, 1);
    await insertTransaction(saver);

    const res = await asUser(admin.id).get('/api/admin/failures');

    expect(res.status).toBe(200);
    expect(res.body.data.days).toBe(30);
    expect(res.body.data.importFailures).toEqual([
      { key: 'wrong_type_pdf', events: 3, people: 2 },
      { key: 'too_big', events: 1, people: 1 },
    ]);
    expect(res.body.data.crashes).toEqual([{ key: '/budgets/:id', events: 2, people: 1 }]);
    expect(res.body.data.firstTransaction).toEqual({ events: 3, startedPeople: 3, neverSavedPeople: 2 });
  });

  it('is only for admins', async () => {
    const user = await createUser();

    const res = await asUser(user.id).get('/api/admin/failures');

    expect(res.status).toBe(403);
  });
});
