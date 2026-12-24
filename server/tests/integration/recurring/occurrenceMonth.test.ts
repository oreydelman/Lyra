import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import RecurringTemplate from '../../../src/models/RecurringTemplate';
import Transaction from '../../../src/models/Transaction';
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

const createSeries = async (world: World) => {
  const res = await asUser(world.id).post('/api/recurring-templates/with-transactions', {
    type: 'Expense',
    name: 'Rent',
    amount: 100,
    frequency: 'Monthly',
    dayOfMonth: 15,
    startDate: '2026-01-01',
    accountId: world.accountId,
    categoryId: world.expenseCategoryId,
    paymentMethodId: world.bankId,
  });

  return res.body.data.template._id as string;
};

const rowsInMonth = async (world: World, templateId: string, year: number, month: number) => {
  const list = await asUser(world.id).get(`/api/transactions?year=${year}&month=${month}`);

  return list.body.data.data.filter((tx: { templateId?: string }) => tx.templateId === templateId);
};

const dates = (templateId: string) =>
  Transaction.find({ templateId })
    .sort({ date: 1 })
    .lean()
    .then(rows => rows.map(row => row.date!.toISOString().slice(0, 10)));

describe('deleting an upcoming occurrence that was edited', () => {
  const materializeFebruary = (world: World, templateId: string) =>
    asUser(world.id).post(`/api/recurring-templates/${templateId}/materialize`, {
      occurrenceDate: '2027-02-01',
      amount: 5,
    });

  it('does not bring the original back as an upcoming payment', async () => {
    const world = await createWorld();
    const templateId = await createSeries(world);

    await materializeFebruary(world, templateId);
    const [row] = await rowsInMonth(world, templateId, 2027, 2);
    await asUser(world.id).delete(`/api/transactions/${row._id}`);

    expect(await rowsInMonth(world, templateId, 2027, 2)).toHaveLength(0);
    expect(await rowsInMonth(world, templateId, 2027, 3)).toHaveLength(1);
  });

  it('is not generated either once its day arrives', async () => {
    const world = await createWorld();
    const templateId = await createSeries(world);

    await materializeFebruary(world, templateId);
    const [row] = await rowsInMonth(world, templateId, 2027, 2);
    await asUser(world.id).delete(`/api/transactions/${row._id}`);

    freezeAt('2027-03-20T12:00:00.000Z');
    const template = await RecurringTemplate.findById(templateId).lean();
    await generatePendingTransactions(template!.userId.toString());

    const generated = await dates(templateId);

    expect(generated).not.toContain('2027-02-15');
    expect(generated).toContain('2027-03-15');
  });

  it('keeps a deleted past row gone and remembers it for a later rebuild of the series', async () => {
    const world = await createWorld();
    const templateId = await createSeries(world);
    const [october] = await Transaction.find({ templateId }).sort({ date: -1 }).limit(1).lean();

    await asUser(world.id).delete(`/api/transactions/${october._id}`);

    expect((await RecurringTemplate.findById(templateId).lean())?.skippedMonths).toEqual(['2026-10']);
    expect(await rowsInMonth(world, templateId, 2026, 10)).toHaveLength(0);
  });
});

describe('moving an upcoming occurrence to another month', () => {
  it('does not show the original month a second time', async () => {
    const world = await createWorld();
    const templateId = await createSeries(world);

    await asUser(world.id).post(`/api/recurring-templates/${templateId}/materialize`, {
      occurrenceDate: '2027-02-01',
      date: '2027-01-20',
      amount: 5,
    });

    const january = await rowsInMonth(world, templateId, 2027, 1);

    expect(january.map((tx: { isVirtual?: boolean }) => !!tx.isVirtual).sort()).toEqual([false, true]);
    expect(await rowsInMonth(world, templateId, 2027, 2)).toHaveLength(0);
  });
});

describe('cutting a series at a row that was moved into the previous month', () => {
  // October's payment was paid early, on September 30, so September holds two rows.
  const moveOctoberToSeptember30 = async (world: World, templateId: string) => {
    const october = await Transaction.findOne({ templateId, occurrenceMonth: '2026-10' });

    await asUser(world.id).put(`/api/transactions/${october!._id}`, { date: '2026-09-30' });
  };

  it('"this and future" delete keeps the earlier month and removes the moved row', async () => {
    const world = await createWorld();
    const templateId = await createSeries(world);

    await moveOctoberToSeptember30(world, templateId);
    await asUser(world.id).post(`/api/recurring-templates/${templateId}/deactivate-from`, {
      fromDate: '2026-09-30',
      occurrenceDate: '2026-10-01',
    });

    const remaining = await dates(templateId);

    expect(remaining[remaining.length - 1]).toBe('2026-09-15');
    expect(remaining).not.toContain('2026-09-30');
  });

  it('"this and future" edit keeps the earlier month and does not repeat it', async () => {
    const world = await createWorld();
    const templateId = await createSeries(world);

    await moveOctoberToSeptember30(world, templateId);
    const split = await asUser(world.id).put(`/api/recurring-templates/${templateId}/split`, {
      fromDate: '2026-09-30',
      occurrenceDate: '2026-10-01',
      amount: 77,
      accountId: world.accountId,
      categoryId: world.expenseCategoryId,
      paymentMethodId: world.bankId,
    });

    expect(split.status).toBe(200);

    const septemberRows = await Transaction.find({
      date: { $gte: new Date('2026-09-01'), $lt: new Date('2026-10-01') },
      templateId: { $in: [templateId, split.body.data.newTemplate._id] },
    }).lean();

    expect(septemberRows).toHaveLength(1);
    expect(septemberRows[0].amount).toBe(10000);
    expect(
      await Transaction.countDocuments({ templateId: split.body.data.newTemplate._id, amount: 7700 })
    ).toBeGreaterThan(0);
  });

  it('still cuts from the exact date when the caller does not say which occurrence it is', async () => {
    const world = await createWorld();
    const templateId = await createSeries(world);

    await asUser(world.id).post(`/api/recurring-templates/${templateId}/deactivate-from`, {
      fromDate: '2026-08-15',
    });

    const remaining = await dates(templateId);

    expect(remaining[remaining.length - 1]).toBe('2026-07-15');
  });
});
