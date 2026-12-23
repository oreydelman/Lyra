import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import app from '../../../src/app';
import { bearer, signTestToken } from '../../helpers/tokens';
import { asUser } from '../helpers/api';
import { createWorld, seedTransaction, World } from '../helpers/factories';

const reconcileUrl = (world: World) => `/api/accounts/${world.accountId}/reconcile`;

const seedExpense = (world: World, date: string, amountCents: number) =>
  seedTransaction({
    userId: world.id,
    workspaceId: world.workspaceId,
    type: 'Expense',
    amountCents,
    date,
    accountId: world.accountId,
    categoryId: world.expenseCategoryId,
  });

const statusOf = async (world: World) => {
  const res = await asUser(world.id).get(reconcileUrl(world));

  return res.body.data as { balance: number; checkpointDate: string; lastVerifiedAt: string | null };
};

const uploadFile = (world: World, filename: string, contentType: string) =>
  request(app)
    .post(`${reconcileUrl(world)}/files`)
    .set('Authorization', bearer(signTestToken({ userId: world.id })))
    .attach('file', Buffer.from('Date,Description,Amount\n03/11/2026,Coffee,18'), {
      filename,
      contentType,
    });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('confirming a balance', () => {
  it.each([
    ['during the day', '2026-11-10T12:00:00.000Z'],
    ['just after midnight in Israel', '2026-11-09T22:30:00.000Z'],
  ])('keeps the balance and moves the anchor to now, %s', async (_when, now) => {
    vi.setSystemTime(new Date(now));
    const world = await createWorld();
    await seedExpense(world, '2026-11-05', 4000);
    await seedExpense(world, '2026-11-10', 1500);

    expect((await statusOf(world)).balance).toBe(-55);

    const res = await asUser(world.id).post(`${reconcileUrl(world)}/verify`);

    expect(res.status).toBe(200);
    expect(await statusOf(world)).toEqual({
      balance: -55,
      checkpointDate: now,
      lastVerifiedAt: now,
    });
  });

  it('leaves the balance alone when an older transaction is added afterwards', async () => {
    vi.setSystemTime(new Date('2026-11-10T12:00:00.000Z'));
    const world = await createWorld();
    await seedExpense(world, '2026-11-05', 4000);
    await asUser(world.id).post(`${reconcileUrl(world)}/verify`);

    await seedExpense(world, '2026-08-01', 9900);

    expect((await statusOf(world)).balance).toBe(-40);
  });

  it('closes the gap with a balancing entry and confirms the result', async () => {
    vi.setSystemTime(new Date('2026-11-09T22:30:00.000Z'));
    const world = await createWorld();
    await seedExpense(world, '2026-11-05', 4000);

    const res = await asUser(world.id).post(`${reconcileUrl(world)}/balancing`, {
      amount: 12.5,
      name: 'Balancing entry',
    });

    expect(res.status).toBeLessThan(300);
    expect((await statusOf(world)).balance).toBe(-52.5);
  });
});

describe('comparing files from before the anchor', () => {
  it('skips rows that the confirmed balance already includes', async () => {
    vi.setSystemTime(new Date('2026-11-10T12:00:00.000Z'));
    const world = await createWorld();
    await asUser(world.id).post(`${reconcileUrl(world)}/verify`);

    const res = await asUser(world.id).post(`${reconcileUrl(world)}/compare`, {
      rows: [],
      bankRows: [{ date: '2026-08-01', name: 'Old rent', amount: 99, card: null }],
    });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ missing: [], skippedCount: 1 });
  });
});

describe('uploading a statement', () => {
  it('goes by the file name when the browser reports csv as Excel', async () => {
    const world = await createWorld();
    const res = await uploadFile(world, 'statement.csv', 'application/vnd.ms-excel');

    expect(res.status).toBe(200);
    expect(res.body.data.rows).toHaveLength(1);
  });

  it('refuses a file that is not a spreadsheet', async () => {
    const world = await createWorld();
    const res = await uploadFile(world, 'photo.png', 'image/png');

    expect(res.status).toBe(400);
  });
});
