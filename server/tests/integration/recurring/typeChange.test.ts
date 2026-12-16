import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import RecurringTemplate from '../../../src/models/RecurringTemplate';
import Transaction from '../../../src/models/Transaction';
import { asUser } from '../helpers/api';
import {
  balanceEffect,
  balancesOf,
  CONVERSIONS,
  createTypeWorld,
  expectShapeOf,
  fieldsFor,
  invalidChangesTo,
  Type,
  TypeWorld,
} from '../helpers/typeChange';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-10T12:00:00.000Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

const createRecurring = async (
  world: TypeWorld,
  type: Type,
  overrides: Record<string, unknown> = {}
) => {
  const res = await asUser(world.id).post('/api/recurring-templates/with-transactions', {
    ...fieldsFor(world, type),
    amount: 100,
    frequency: 'Monthly',
    dayOfMonth: 5,
    startDate: '2026-08-01',
    paymentMethodId: world.bankId,
    ...overrides,
  });

  expect(res.status).toBe(201);

  return res.body.data.template._id as string;
};

const changes = (world: TypeWorld, type: Type, overrides: Record<string, unknown> = {}) => ({
  ...fieldsFor(world, type),
  amount: 100,
  paymentMethodId: world.bankId,
  ...overrides,
});

const rowsOf = (templateId: string) => Transaction.find({ templateId }).sort({ date: 1 }).lean();

const allRows = (world: TypeWorld) =>
  Transaction.find({ workspaceId: world.workspaceId }).sort({ date: 1 }).lean();

const split = (world: TypeWorld, templateId: string, payload: object) =>
  asUser(world.id).put(`/api/recurring-templates/${templateId}/split`, {
    fromDate: '2026-10-05',
    ...payload,
  });

const materialize = (
  world: TypeWorld,
  templateId: string,
  occurrenceDate: string,
  payload: object
) =>
  asUser(world.id).post(`/api/recurring-templates/${templateId}/materialize`, {
    occurrenceDate,
    date: `${occurrenceDate}T00:00:00.000Z`,
    ...payload,
  });

describe.each(CONVERSIONS)('this and future occurrences from %s to %s', (from, to) => {
  it('splits the template, leaving past occurrences on the old type', async () => {
    const world = await createTypeWorld();
    const templateId = await createRecurring(world, from);
    const res = await split(world, templateId, changes(world, to));

    expect(res.status).toBe(200);

    const newTemplateId = res.body.data.newTemplate._id;
    const past = await rowsOf(templateId);
    const future = await rowsOf(newTemplateId);

    expect(past).toHaveLength(2);
    expect(future).toHaveLength(2);
    past.forEach(row => expectShapeOf(row, world, from));
    future.forEach(row => expectShapeOf(row, world, to));
    expectShapeOf(await RecurringTemplate.findById(newTemplateId).lean(), world, to);

    const [fromMain, fromSecond] = balanceEffect(from, 10000, 2);
    const [toMain, toSecond] = balanceEffect(to, 10000, 2);

    expect(await balancesOf(world)).toEqual([fromMain + toMain, fromSecond + toSecond]);
  });

  it('rejects every invalid request without touching the series', async () => {
    const world = await createTypeWorld();
    const templateId = await createRecurring(world, from);
    const before = await allRows(world);

    for (const [label, overrides] of await invalidChangesTo(world, to)) {
      const inherited = from !== 'Transfer' && to !== 'Transfer';

      if (inherited && ['no name', 'no account'].includes(label)) {
        continue;
      }

      const res = await split(world, templateId, changes(world, to, overrides));

      expect(res.status, label).toBe(400);
    }

    expect(await allRows(world)).toEqual(before);
    expect(await RecurringTemplate.countDocuments({ workspaceId: world.workspaceId })).toBe(1);
    expect((await RecurringTemplate.findById(templateId).lean())?.endDate).toBeUndefined();
  });
});

describe.each(CONVERSIONS)('a single occurrence from %s to %s', (from, to) => {
  it('records a not-yet-generated occurrence under the new type', async () => {
    const world = await createTypeWorld();
    const templateId = await createRecurring(world, from);
    const res = await materialize(world, templateId, '2026-12-05', changes(world, to));

    expect(res.status).toBe(200);
    expectShapeOf(await Transaction.findById(res.body.data._id).lean(), world, to);
    expectShapeOf(await RecurringTemplate.findById(templateId).lean(), world, from);
  });

  it('converts an already recorded occurrence and moves the balances', async () => {
    const world = await createTypeWorld();
    const templateId = await createRecurring(world, from);
    const res = await materialize(world, templateId, '2026-11-05', changes(world, to));

    expect(res.status).toBe(200);

    const rows = await rowsOf(templateId);

    expect(rows).toHaveLength(4);
    expectShapeOf(rows[3], world, to);
    rows.slice(0, 3).forEach(row => expectShapeOf(row, world, from));

    const [fromMain, fromSecond] = balanceEffect(from, 10000, 3);
    const [toMain, toSecond] = balanceEffect(to, 10000);

    expect(await balancesOf(world)).toEqual([fromMain + toMain, fromSecond + toSecond]);
  });

  it('rejects every invalid request without touching the series', async () => {
    const world = await createTypeWorld();
    const templateId = await createRecurring(world, from);
    const before = await allRows(world);

    for (const [label, overrides] of await invalidChangesTo(world, to)) {
      const inherited = from !== 'Transfer' && to !== 'Transfer';

      if (inherited && ['no name', 'no account'].includes(label)) {
        continue;
      }

      const res = await materialize(
        world,
        templateId,
        '2026-11-05',
        changes(world, to, overrides)
      );

      expect(res.status, label).toBe(400);
    }

    expect(await allRows(world)).toEqual(before);
  });
});

describe.each(['Income', 'Transfer'] as const)('a recurring bill cannot become %s', to => {
  const createBill = async (world: TypeWorld) =>
    createRecurring(world, 'Expense', { kind: 'bill', billType: 'electricity' });

  it('for this and future occurrences', async () => {
    const world = await createTypeWorld();
    const templateId = await createBill(world);
    const before = await allRows(world);
    const res = await split(world, templateId, changes(world, to));

    expect(res.status).toBe(400);
    expect(await allRows(world)).toEqual(before);
  });

  it('for a single occurrence, recorded or not', async () => {
    const world = await createTypeWorld();
    const templateId = await createBill(world);
    const before = await allRows(world);

    for (const date of ['2026-11-05', '2026-12-05']) {
      const res = await materialize(world, templateId, date, changes(world, to));

      expect(res.status).toBe(400);
    }

    expect(await allRows(world)).toEqual(before);
  });

  it('through a direct transaction edit', async () => {
    const world = await createTypeWorld();
    const templateId = await createBill(world);
    const [row] = await rowsOf(templateId);
    const res = await asUser(world.id).put(`/api/transactions/${row._id}`, changes(world, to));

    expect(res.status).toBe(400);
    expect((await Transaction.findById(row._id).lean())?.type).toBe('Expense');
  });
});
