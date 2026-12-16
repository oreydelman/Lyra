import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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

const body = (world: TypeWorld, type: Type, overrides: Record<string, unknown> = {}) => ({
  ...fieldsFor(world, type),
  amount: 50,
  date: '2026-11-03',
  paymentMethodId: world.bankId,
  ...overrides,
});

const createTransaction = async (world: TypeWorld, type: Type) => {
  const res = await asUser(world.id).post('/api/transactions', body(world, type));

  expect(res.status).toBe(201);

  return res.body.data.transaction._id as string;
};

const change = (world: TypeWorld, id: string, payload: object) =>
  asUser(world.id).put(`/api/transactions/${id}`, payload);

const stored = (id: string) => Transaction.findById(id).lean();

describe.each(CONVERSIONS)('changing a transaction from %s to %s', (from, to) => {
  it('keeps only the fields of the new type and moves the balances', async () => {
    const world = await createTypeWorld();
    const id = await createTransaction(world, from);
    const res = await change(world, id, body(world, to));

    expect(res.status).toBe(200);
    expectShapeOf(await stored(id), world, to);
    expect(await balancesOf(world)).toEqual(balanceEffect(to, 5000));
  });

  it('can be changed back again', async () => {
    const world = await createTypeWorld();
    const id = await createTransaction(world, from);

    await change(world, id, body(world, to));
    const res = await change(world, id, body(world, from));

    expect(res.status).toBe(200);
    expectShapeOf(await stored(id), world, from);
    expect(await balancesOf(world)).toEqual(balanceEffect(from, 5000));
  });

  it('rejects every invalid request and leaves the transaction as it was', async () => {
    const world = await createTypeWorld();
    const id = await createTransaction(world, from);
    const before = await stored(id);

    for (const [label, overrides] of await invalidChangesTo(world, to)) {
      // Fields both types share are inherited, so leaving them out of the request is valid.
      const inherited = from !== 'Transfer' && to !== 'Transfer';
      const isInherited = inherited && ['no name', 'no account'].includes(label);

      if (isInherited) {
        continue;
      }

      const res = await change(world, id, body(world, to, overrides));

      expect(res.status, label).toBe(400);
    }

    expect(await stored(id)).toEqual(before);
  });

  it('rejects a bare type change, which is missing the new fields', async () => {
    const world = await createTypeWorld();
    const id = await createTransaction(world, from);
    const res = await change(world, id, { type: to });

    expect(res.status).toBe(400);
    expectShapeOf(await stored(id), world, from);
  });
});

describe('type change details', () => {
  it('keeps a savings category, which fits both income and expense', async () => {
    const world = await createTypeWorld();
    const res = await asUser(world.id).post(
      '/api/transactions',
      body(world, 'Expense', { categoryId: world.savingsCategoryId })
    );
    const id = res.body.data.transaction._id;
    const changed = await change(world, id, { type: 'Income' });

    expect(changed.status).toBe(200);
    expect((await stored(id))?.category?.toString()).toBe(world.savingsCategoryId);
  });

  it('still allows a partial edit that keeps the type', async () => {
    const world = await createTypeWorld();
    const id = await createTransaction(world, 'Expense');
    const res = await change(world, id, { type: 'Expense', note: 'still fine' });

    expect(res.status).toBe(200);
    expectShapeOf(await stored(id), world, 'Expense');
  });

  it('marks an imported wallet payment as reviewed once it becomes a transfer', async () => {
    const world = await createTypeWorld();
    const id = await createTransaction(world, 'Expense');

    await Transaction.updateOne({ _id: id }, { source: 'apple_pay', reviewedAt: null });
    await change(world, id, body(world, 'Transfer'));

    expect((await stored(id))?.reviewedAt).toBeInstanceOf(Date);
  });
});
