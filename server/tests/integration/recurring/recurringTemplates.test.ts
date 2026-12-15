import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Account from '../../../src/models/Account';
import RecurringTemplate from '../../../src/models/RecurringTemplate';
import Transaction from '../../../src/models/Transaction';
import { syncAccountBalance } from '../../../src/services/balanceService';
import { generatePendingTransactions } from '../../../src/services/recurringTemplateService';
import { asUser } from '../helpers/api';
import { createWorld, World } from '../helpers/factories';

const freezeAt = (iso: string) => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(iso));
};

beforeEach(() => freezeAt('2026-11-10T12:00:00.000Z'));

afterEach(() => {
  vi.useRealTimers();
});

const templateBody = (world: World, overrides: Record<string, unknown> = {}) => ({
  type: 'Expense',
  name: 'Rent',
  amount: 100,
  frequency: 'Monthly',
  dayOfMonth: 15,
  startDate: '2026-01-01',
  accountId: world.accountId,
  categoryId: world.expenseCategoryId,
  paymentMethodId: world.bankId,
  ...overrides,
});

const createWithTransactions = (world: World, overrides: Record<string, unknown> = {}) =>
  asUser(world.id).post('/api/recurring-templates/with-transactions', templateBody(world, overrides));

const generatedDates = async (templateId: string) => {
  const rows = await Transaction.find({ templateId }).sort({ date: 1 }).lean();

  return rows.map(row => row.date!.toISOString().slice(0, 10));
};

describe('generating occurrences', () => {
  it('creates one transaction per elapsed month, linked to the template', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);

    expect(res.status).toBe(201);

    const templateId = res.body.data.template._id;
    const rows = await Transaction.find({ templateId }).lean();

    expect(rows).toHaveLength(10);
    expect(rows.every(row => row.templateId?.toString() === templateId)).toBe(true);
    expect(rows.every(row => row.amount === 10000)).toBe(true);
  });

  it('does not generate an occurrence that is still in the future', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world, { dayOfMonth: 25 });
    const dates = await generatedDates(res.body.data.template._id);

    expect(dates[dates.length - 1]).toBe('2026-10-25');
  });

  it('generates the current month once its day has arrived', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world, { dayOfMonth: 10 });
    const dates = await generatedDates(res.body.data.template._id);

    expect(dates[dates.length - 1]).toBe('2026-11-10');
  });

  it('clamps the 31st to shorter months', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world, { dayOfMonth: 31 });

    expect(await generatedDates(res.body.data.template._id)).toEqual([
      '2026-01-31',
      '2026-02-28',
      '2026-03-31',
      '2026-04-30',
      '2026-05-31',
      '2026-06-30',
      '2026-07-31',
      '2026-08-31',
      '2026-09-30',
      '2026-10-31',
    ]);
  });

  it('uses February 29th in a leap year', async () => {
    freezeAt('2028-03-15T12:00:00.000Z');

    const world = await createWorld();
    const res = await createWithTransactions(world, { dayOfMonth: 30, startDate: '2028-01-01' });

    expect(await generatedDates(res.body.data.template._id)).toEqual([
      '2028-01-30',
      '2028-02-29',
    ]);
  });

  it('generates a yearly template once a year', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world, {
      frequency: 'Yearly',
      dayOfMonth: 20,
      startDate: '2024-05-01',
    });

    expect(await generatedDates(res.body.data.template._id)).toEqual([
      '2024-05-20',
      '2025-05-20',
      '2026-05-20',
    ]);
  });

  it('generates a bimonthly template every other month from the start month', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world, {
      frequency: 'Bimonthly',
      startDate: '2026-03-01',
    });

    expect(await generatedDates(res.body.data.template._id)).toEqual([
      '2026-03-15',
      '2026-05-15',
      '2026-07-15',
      '2026-09-15',
    ]);
  });

  it('stops at the end date', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world, { endDate: '2026-03-20' });

    expect(await generatedDates(res.body.data.template._id)).toEqual([
      '2026-01-15',
      '2026-02-15',
      '2026-03-15',
    ]);
  });

  it('keeps the same calendar day across the Israel DST switch', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world, { dayOfMonth: 27, startDate: '2026-03-01' });
    const rows = await Transaction.find({ templateId: res.body.data.template._id })
      .sort({ date: 1 })
      .lean();

    expect(rows[0].date!.toISOString()).toBe('2026-03-27T00:00:00.000Z');
    expect(rows[7].date!.toISOString()).toBe('2026-10-27T00:00:00.000Z');
  });

  it('is idempotent: running the generator again adds nothing', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);

    const again = await generatePendingTransactions(world.id);

    expect(again).toHaveLength(0);
    expect(await Transaction.countDocuments({ templateId: res.body.data.template._id })).toBe(10);
  });

  it('picks up the next month when time moves on', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);

    freezeAt('2026-12-20T12:00:00.000Z');
    const created = await generatePendingTransactions(world.id);

    expect(created).toHaveLength(2);
    expect(await generatedDates(res.body.data.template._id)).toContain('2026-12-15');
  });

  it('stores the amount in whole agorot', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world, { amount: 19.99, startDate: '2026-10-01' });
    const row = await Transaction.findOne({ templateId: res.body.data.template._id }).lean();

    expect(row?.amount).toBe(1999);
  });
});

describe('template validation', () => {
  it.each([
    ['day of month 0', { dayOfMonth: 0 }],
    ['day of month 32', { dayOfMonth: 32 }],
    ['fractional day of month', { dayOfMonth: 10.5 }],
    ['unknown frequency', { frequency: 'Weekly' }],
    ['end date before start', { endDate: '2025-12-31' }],
    ['end date equal to start', { endDate: '2026-01-01' }],
    ['zero amount', { amount: 0 }],
    ['negative amount', { amount: -3 }],
    ['malformed category id', { categoryId: 'nope' }],
    ['missing start date', { startDate: undefined }],
  ])('rejects %s with 400', async (_label, overrides) => {
    const world = await createWorld();
    const res = await asUser(world.id).post('/api/recurring-templates', templateBody(world, overrides));

    expect(res.status).toBe(400);
  });

  it('rejects a missing payment method with 400', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).post(
      '/api/recurring-templates',
      templateBody(world, { paymentMethodId: undefined })
    );

    expect(res.status).toBe(400);
  });

  it('rejects an income category on an expense template with 400', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).post(
      '/api/recurring-templates',
      templateBody(world, { categoryId: world.incomeCategoryId })
    );

    expect(res.status).toBe(400);
  });

  it('rejects references to another workspace with 400', async () => {
    const world = await createWorld();
    const stranger = await createWorld();
    const res = await asUser(world.id).post(
      '/api/recurring-templates',
      templateBody(world, { accountId: stranger.accountId })
    );

    expect(res.status).toBe(400);
  });

  it('returns 404 for a template of another workspace and 400 for a malformed id', async () => {
    const world = await createWorld();
    const stranger = await createWorld();
    const theirs = await createWithTransactions(stranger);

    expect(
      (await asUser(world.id).get(`/api/recurring-templates/${theirs.body.data.template._id}`)).status
    ).toBe(404);
    expect((await asUser(world.id).get('/api/recurring-templates/xyz')).status).toBe(400);
  });
});

describe('changing one occurrence versus the series', () => {
  it('editing one transaction leaves the template and the other occurrences alone', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);
    const templateId = res.body.data.template._id;
    const [first] = await Transaction.find({ templateId }).sort({ date: 1 });

    await asUser(world.id).put(`/api/transactions/${first._id}`, { amount: 250 });

    const template = await RecurringTemplate.findById(templateId).lean();
    const others = await Transaction.find({ templateId, _id: { $ne: first._id } }).lean();

    expect(template?.amount).toBe(10000);
    expect(others.every(row => row.amount === 10000)).toBe(true);
  });

  it('deleting one transaction keeps the template, and the generator does not bring it back', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);
    const templateId = res.body.data.template._id;
    const [first] = await Transaction.find({ templateId }).sort({ date: 1 });

    await asUser(world.id).delete(`/api/transactions/${first._id}`);
    await generatePendingTransactions(world.id);

    expect(await Transaction.countDocuments({ templateId })).toBe(9);
    expect(await RecurringTemplate.countDocuments({ _id: templateId })).toBe(1);
  });

  it('"this and future" delete cuts the series at the month and removes later rows', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);
    const templateId = res.body.data.template._id;

    const cut = await asUser(world.id).post(`/api/recurring-templates/${templateId}/deactivate-from`, {
      fromDate: '2026-06-01',
    });

    expect(cut.status).toBe(200);
    expect(await generatedDates(templateId)).toEqual([
      '2026-01-15',
      '2026-02-15',
      '2026-03-15',
      '2026-04-15',
      '2026-05-15',
    ]);
    expect(new Date(cut.body.data.endDate).toISOString().slice(0, 10)).toBe('2026-05-31');
  });

  it('"this and future" delete from the first month deactivates the template and clears all rows', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);
    const templateId = res.body.data.template._id;

    await asUser(world.id).post(`/api/recurring-templates/${templateId}/deactivate-from`, {
      fromDate: '2026-01-15',
    });

    const template = await RecurringTemplate.findById(templateId).lean();

    expect(template?.isActive).toBe(false);
    expect(await Transaction.countDocuments({ templateId })).toBe(0);
  });

  it('"this and future" delete keeps the earlier month\'s own row when a later row was moved into it', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);
    const templateId = res.body.data.template._id;
    const [, , , april] = await Transaction.find({ templateId }).sort({ date: 1 });

    await asUser(world.id).put(`/api/transactions/${april._id}`, { date: '2026-03-31' });
    await asUser(world.id).post(`/api/recurring-templates/${templateId}/deactivate-from`, {
      fromDate: '2026-03-31T00:00:00.000Z',
    });

    expect(await generatedDates(templateId)).toEqual(['2026-01-15', '2026-02-15', '2026-03-15']);
  });

  it('"this and future" delete from the first month removes a first row that was moved earlier', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world, { startDate: '2026-03-15' });
    const templateId = res.body.data.template._id;
    const [first] = await Transaction.find({ templateId }).sort({ date: 1 });

    await asUser(world.id).put(`/api/transactions/${first._id}`, { date: '2026-03-10' });
    await asUser(world.id).post(`/api/recurring-templates/${templateId}/deactivate-from`, {
      fromDate: '2026-03-10T00:00:00.000Z',
    });

    expect(await Transaction.countDocuments({ templateId })).toBe(0);
    expect((await RecurringTemplate.findById(templateId).lean())?.isActive).toBe(false);
  });

  it('"this and future" delete brings the account balance back right away', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);
    const templateId = res.body.data.template._id;

    await syncAccountBalance(world.workspaceId, world.accountId);
    expect((await Account.findById(world.accountId).lean())?.balance).toBe(-100000);

    await asUser(world.id).post(`/api/recurring-templates/${templateId}/deactivate-from`, {
      fromDate: '2026-08-15',
    });

    expect((await Account.findById(world.accountId).lean())?.balance).toBe(-70000);
  });

  it('"this and future" edit ends the old series and starts a new one with the changes', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);
    const oldId = res.body.data.template._id;

    const split = await asUser(world.id).put(`/api/recurring-templates/${oldId}/split`, {
      fromDate: '2026-08-01',
      amount: 99,
      accountId: world.accountId,
      categoryId: world.expenseCategoryId,
      paymentMethodId: world.bankId,
    });

    expect(split.status).toBe(200);

    const newId = split.body.data.newTemplate._id;
    const oldRows = await generatedDates(oldId);
    const newRows = await Transaction.find({ templateId: newId }).lean();

    expect(oldRows[oldRows.length - 1]).toBe('2026-07-15');
    expect(newRows.some(row => row.date!.toISOString().startsWith('2026-08') && row.amount === 9900)).toBe(
      true
    );
    expect(newId).not.toBe(oldId);
  });

  // The split only sends what changed, but validation demands a payment method, so the call is
  // rejected with 400. The old series must not be cut short before that check runs.
  it('a rejected split leaves the original series untouched', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);
    const oldId = res.body.data.template._id;

    const split = await asUser(world.id).put(`/api/recurring-templates/${oldId}/split`, {
      fromDate: '2026-08-01',
      amount: 99,
    });
    const template = await RecurringTemplate.findById(oldId).lean();

    expect(split.status).toBeGreaterThanOrEqual(400);
    expect(template?.endDate).toBeUndefined();
  });

  it('materializing a future occurrence creates exactly one real row for that month', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);
    const templateId = res.body.data.template._id;

    const done = await asUser(world.id).post(`/api/recurring-templates/${templateId}/materialize`, {
      occurrenceDate: '2027-02-01',
      amount: 77,
    });
    const list = await asUser(world.id).get('/api/transactions?year=2027&month=2');
    const february = list.body.data.data.filter((tx: { templateId?: string }) => tx.templateId === templateId);

    expect(done.status).toBe(200);
    expect(february).toHaveLength(1);
    expect(february[0].amount).toBe(77);
    expect(february[0].isVirtual).toBeUndefined();
  });

  it('shows future months as virtual rows that are not stored', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);
    const list = await asUser(world.id).get('/api/transactions?year=2027&month=1');
    const virtual = list.body.data.data.filter((tx: { isVirtual?: boolean }) => tx.isVirtual);

    expect(virtual).toHaveLength(1);
    expect(virtual[0].templateId).toBe(res.body.data.template._id);
    expect(await Transaction.countDocuments({ templateId: res.body.data.template._id })).toBe(10);
  });

  it('rejects deactivate-from without a date with 400', async () => {
    const world = await createWorld();
    const res = await createWithTransactions(world);
    const bad = await asUser(world.id).post(
      `/api/recurring-templates/${res.body.data.template._id}/deactivate-from`,
      {}
    );

    expect(bad.status).toBe(400);
  });
});
