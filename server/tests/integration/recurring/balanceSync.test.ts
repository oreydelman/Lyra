import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { asUser } from '../helpers/api';
import { balancesOf, createTypeWorld, fieldsFor, TypeWorld } from '../helpers/typeChange';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-10T12:00:00.000Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

const expense = (world: TypeWorld, overrides: Record<string, unknown> = {}) => ({
  ...fieldsFor(world, 'Expense'),
  amount: 100,
  paymentMethodId: world.bankId,
  ...overrides,
});

// Four occurrences are already due: August to November.
const createSeries = async (world: TypeWorld) => {
  const res = await asUser(world.id).post(
    '/api/recurring-templates/with-transactions',
    expense(world, { frequency: 'Monthly', dayOfMonth: 5, startDate: '2026-08-01' })
  );

  expect(res.status).toBe(201);

  return res.body.data.template._id as string;
};

const urlOf = (templateId: string, action: string) =>
  `/api/recurring-templates/${templateId}/${action}`;

describe('account balances after recurring actions', () => {
  it('counts the occurrences recorded when a series is created', async () => {
    const world = await createTypeWorld();

    await createSeries(world);

    expect(await balancesOf(world)).toEqual([-40000, 0]);
  });

  it('follows a new amount for this and future occurrences', async () => {
    const world = await createTypeWorld();
    const templateId = await createSeries(world);
    const res = await asUser(world.id).put(
      urlOf(templateId, 'split'),
      expense(world, { fromDate: '2026-10-05', amount: 250 })
    );

    expect(res.status).toBe(200);
    expect(await balancesOf(world)).toEqual([-70000, 0]);
  });

  it('moves money between accounts when the series changes account', async () => {
    const world = await createTypeWorld();
    const templateId = await createSeries(world);

    await asUser(world.id).put(
      urlOf(templateId, 'split'),
      expense(world, { fromDate: '2026-10-05', accountId: world.secondAccountId })
    );

    expect(await balancesOf(world)).toEqual([-20000, -20000]);
  });

  it('follows a single occurrence edited through the series', async () => {
    const world = await createTypeWorld();
    const templateId = await createSeries(world);

    await asUser(world.id).post(
      urlOf(templateId, 'materialize'),
      expense(world, { occurrenceDate: '2026-11-05', date: '2026-11-05', amount: 250 })
    );

    expect(await balancesOf(world)).toEqual([-55000, 0]);
  });

  it.each([
    ['part of', '2026-10-05', -20000],
    ['all of', '2026-08-05', 0],
  ])('gives the money back when %s a series is deleted', async (_label, fromDate, balance) => {
    const world = await createTypeWorld();
    const templateId = await createSeries(world);
    const res = await asUser(world.id).post(urlOf(templateId, 'deactivate-from'), { fromDate });

    expect(res.status).toBe(200);
    expect(await balancesOf(world)).toEqual([balance, 0]);
  });
});
