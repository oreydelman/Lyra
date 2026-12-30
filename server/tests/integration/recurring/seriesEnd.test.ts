import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import RecurringTemplate from '../../../src/models/RecurringTemplate';
import Transaction from '../../../src/models/Transaction';
import { asUser } from '../helpers/api';
import { createWorld, World } from '../helpers/factories';

let world: World;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-25T09:00:00.000Z'));
  world = await createWorld();
});

afterEach(() => {
  vi.useRealTimers();
});

const createSeries = async (overrides: Record<string, unknown> = {}): Promise<string> => {
  const res = await asUser(world.id).post('/api/recurring-templates/with-transactions', {
    name: 'Loan',
    type: 'Expense',
    amount: 744,
    frequency: 'Monthly',
    startDate: '2026-09-10',
    dayOfMonth: 10,
    accountId: world.accountId,
    categoryId: world.expenseCategoryId,
    paymentMethodId: world.bankId,
    ...overrides,
  });

  expect(res.status).toBe(201);

  return res.body.data.template._id;
};

const setEnd = (templateId: string, endDate: string | null) =>
  asUser(world.id).put(`/api/recurring-templates/${templateId}/end-date`, { endDate });

const storedEnd = async (templateId: string) =>
  (await RecurringTemplate.findById(templateId).lean<{ endDate?: Date }>())?.endDate
    ?.toISOString()
    .slice(0, 10);

const recordedMonths = async (templateId: string) =>
  (await Transaction.find({ templateId }).sort({ date: 1 }).lean()).map(row => row.occurrenceMonth);

const listMonth = async (year: number, month: number) =>
  (await asUser(world.id).get(`/api/transactions?year=${year}&month=${month}&page=1&sort=asc`)).body
    .data.data;

const splitFrom = (templateId: string, month: string, changes: Record<string, unknown>) =>
  asUser(world.id).put(`/api/recurring-templates/${templateId}/split`, {
    fromDate: `${month}-10`,
    occurrenceDate: `${month}-01`,
    type: 'Expense',
    name: 'Loan',
    amount: 744,
    accountId: world.accountId,
    categoryId: world.expenseCategoryId,
    paymentMethodId: world.bankId,
    ...changes,
  });

describe('changing when a series ends', () => {
  it('moves the end later and keeps every payment that was edited', async () => {
    const id = await createSeries({ endDate: '2027-10-31' });
    await Transaction.updateOne({ templateId: id, occurrenceMonth: '2026-11' }, { amount: 50000 });

    const res = await setEnd(id, '2028-10-31');

    expect(res.status).toBe(200);
    expect(await storedEnd(id)).toBe('2028-10-31');
    expect(await listMonth(2028, 10)).toHaveLength(1);
    expect(await listMonth(2028, 11)).toHaveLength(0);
    expect(
      (await Transaction.findOne({ templateId: id, occurrenceMonth: '2026-11' }).lean())?.amount
    ).toBe(50000);
  });

  it('removes the end', async () => {
    const id = await createSeries({ endDate: '2027-02-28' });

    expect((await setEnd(id, null)).status).toBe(200);
    expect(await storedEnd(id)).toBeUndefined();
    expect(await listMonth(2029, 5)).toHaveLength(1);
  });

  it('deletes payments recorded after an earlier end, and a later end brings them back', async () => {
    const id = await createSeries();
    expect(await recordedMonths(id)).toEqual(['2026-09', '2026-10', '2026-11', '2026-12']);

    await setEnd(id, '2026-10-31');
    expect(await recordedMonths(id)).toEqual(['2026-09', '2026-10']);
    expect(await listMonth(2026, 11)).toHaveLength(0);

    await setEnd(id, '2027-03-31');
    expect(await recordedMonths(id)).toEqual(['2026-09', '2026-10', '2026-11', '2026-12']);
  });

  it('ends with the month before when the end comes before that month is charged', async () => {
    const id = await createSeries();

    await setEnd(id, '2027-03-05');

    expect(await listMonth(2027, 2)).toHaveLength(1);
    expect(await listMonth(2027, 3)).toHaveLength(0);
  });

  it('refuses an end before the first payment and changes nothing', async () => {
    const id = await createSeries({ endDate: '2027-10-31' });

    expect((await setEnd(id, '2026-08-31')).status).toBe(400);
    expect(await storedEnd(id)).toBe('2027-10-31');
    expect(await recordedMonths(id)).toHaveLength(4);
  });

  it.each(['soon', undefined])('refuses %s as an end date', async endDate => {
    const id = await createSeries();

    expect((await setEnd(id, endDate as string)).status).toBe(400);
  });

  it('refuses installments, whose number of payments sets the end', async () => {
    const id = await createSeries({ installmentCount: 6 });

    expect((await setEnd(id, '2028-10-31')).status).toBe(400);
  });

  it('refuses a cancelled series', async () => {
    const id = await createSeries();
    await asUser(world.id).post(`/api/recurring-templates/${id}/cancel`);

    expect((await setEnd(id, '2028-10-31')).status).toBe(400);
  });

  it('is private to the workspace', async () => {
    const id = await createSeries();
    const stranger = await createWorld();

    const res = await asUser(stranger.id).put(`/api/recurring-templates/${id}/end-date`, {
      endDate: '2028-10-31',
    });

    expect(res.status).toBe(404);
  });
});

describe('a series that was changed for this and future payments', () => {
  it('says where it goes on, and cannot be extended over its continuation', async () => {
    const id = await createSeries({ endDate: '2027-10-31' });
    const split = await splitFrom(id, '2027-01', { amount: 744.46 });
    const continuedId = split.body.data.newTemplate._id;

    const old = await asUser(world.id).get(`/api/recurring-templates/${id}`);
    expect(old.body.data.continuedFrom).toBe('2027-01-01T00:00:00.000Z');
    expect((await setEnd(id, '2028-10-31')).status).toBe(409);

    expect((await setEnd(continuedId, '2028-10-31')).status).toBe(200);
    expect((await listMonth(2028, 10)).map((row: { amount: number }) => row.amount)).toEqual([
      744.46,
    ]);
  });

  it('does not mistake another series that starts the next day for its continuation', async () => {
    const id = await createSeries({ endDate: '2026-12-31' });
    await createSeries({
      name: 'Gym',
      startDate: '2027-01-01',
      dayOfMonth: 1,
      type: 'Income',
      categoryId: world.incomeCategoryId,
    });

    expect((await setEnd(id, '2027-06-30')).status).toBe(200);
  });
});
