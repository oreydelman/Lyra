import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Transaction from '../../../src/models/Transaction';
import { asUser } from '../helpers/api';
import { createWorld, seedTransaction, World } from '../helpers/factories';

const getWrap = async (world: World) => {
  const res = await asUser(world.id).get('/api/year-wrap');
  expect(res.status).toBe(200);

  return res.body.data;
};

const buy = (world: World, date: string, amountCents = 1250) =>
  seedTransaction({
    userId: world.id,
    workspaceId: world.workspaceId,
    accountId: world.accountId,
    type: 'Expense',
    amountCents,
    date,
  });

const buyOnDays = async (world: World, month: string, days: number) => {
  for (let day = 1; day <= days; day++) {
    await buy(world, `${month}-${String(day).padStart(2, '0')}`);
  }
};

describe('GET /api/year-wrap', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-26T10:00:00Z') });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sums up the year in display units', async () => {
    const world = await createWorld();
    await buyOnDays(world, '2026-03', 6);
    await buyOnDays(world, '2026-04', 6);
    await buyOnDays(world, '2026-05', 7);

    const { year, wrap } = await getWrap(world);
    const months = wrap.screens.find(({ kind }: { kind: string }) => kind === 'months');

    expect(year).toBe(2026);
    expect(wrap).toMatchObject({ kind: 'ready', purchases: 19, period: { kind: 'year' } });
    expect(months.busiest).toEqual({ month: '2026-05', total: 87.5 });
  });

  it('goes by the Israeli calendar at both ends of the year', async () => {
    const world = await createWorld();
    await buyOnDays(world, '2026-03', 10);
    await buy(world, '2025-12-31T22:30:00Z');
    await buy(world, '2025-12-31T12:00:00Z');

    const { wrap } = await getWrap(world);

    expect(wrap.purchases).toBe(11);
    expect(wrap.period.from).toBe('2026-01-01');
  });

  it('still shows the year that ended when opened in January', async () => {
    vi.setSystemTime(new Date('2027-01-15T10:00:00Z'));
    const world = await createWorld();
    await buyOnDays(world, '2026-03', 10);
    await buyOnDays(world, '2027-01', 9);

    const { year, wrap } = await getWrap(world);

    expect(year).toBe(2026);
    expect(wrap.purchases).toBe(10);
  });

  it('does not make a wrap from saved bills alone', async () => {
    const world = await createWorld();
    await buyOnDays(world, '2026-03', 12);
    await Transaction.updateMany(
      { workspaceId: world.workspaceId },
      { templateId: world.workspaceId }
    );

    const { wrap } = await getWrap(world);

    expect(wrap).toEqual({ kind: 'notEnough', purchases: 0, hasRecurringBills: true });
  });

  it("never includes another household's purchases", async () => {
    const [world, stranger] = [await createWorld(), await createWorld()];
    await buyOnDays(stranger, '2026-03', 20);

    const { wrap } = await getWrap(world);

    expect(wrap).toMatchObject({ kind: 'notEnough', purchases: 0 });
  });
});
