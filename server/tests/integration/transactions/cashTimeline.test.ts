import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import PaymentMethod from '../../../src/models/PaymentMethod';
import { CashTimeline, TimelineCardBill, TimelineTransaction } from '../../../src/types/CashTimeline';
import { asUser } from '../helpers/api';
import {
  createAccount,
  createCategory,
  createPaymentMethod,
  createWorld,
  seedTransaction,
  World,
} from '../helpers/factories';

const NOW = '2026-11-10T12:00:00.000Z';

let world: World;
let cardId: string;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(NOW));
  world = await createWorld();
  cardId = await createPaymentMethod(scope(), { type: 'Credit Card', name: 'Visa', billingDay: 15 });
  await seed({ type: 'Income', shekels: 5000, date: '2026-11-01' });
});

afterEach(() => {
  vi.useRealTimers();
});

const scope = () => ({ userId: world.id, workspaceId: world.workspaceId });

interface Seed {
  type?: 'Income' | 'Expense';
  shekels: number;
  date: string;
  accountId?: string;
  categoryId?: string;
  paymentMethodId?: string;
  belongToPreviousMonth?: boolean;
}

const seed = ({ type = 'Expense', shekels, accountId, ...rest }: Seed) =>
  seedTransaction({
    ...scope(),
    type,
    amountCents: shekels * 100,
    accountId: accountId ?? world.accountId,
    categoryId: type === 'Income' ? world.incomeCategoryId : world.expenseCategoryId,
    ...rest,
  });

const buyOnCard = (shekels: number, date: string, overrides: Partial<Seed> = {}) =>
  seed({ shekels, date, paymentMethodId: cardId, ...overrides });

const repeat = async (body: Record<string, unknown>) => {
  const res = await asUser(world.id).post('/api/recurring-templates/with-transactions', {
    name: 'Rent',
    type: 'Expense',
    frequency: 'Monthly',
    dayOfMonth: 20,
    startDate: '2026-11-20',
    accountId: world.accountId,
    categoryId: world.expenseCategoryId,
    paymentMethodId: world.bankId,
    ...body,
  });

  expect(res.status).toBe(201);
};

const setBudget = async (shekels: number, month: number, categoryId = world.expenseCategoryId) => {
  const res = await asUser(world.id).post('/api/budgets', {
    categoryId,
    year: 2026,
    month,
    limit: shekels,
  });

  expect(res.status).toBe(201);
};

const askFor = (accountId: string, query = '&months=2') =>
  asUser(world.id).get(`/api/transactions/timeline?accountId=${accountId}${query}`);

const loadTimeline = async (accountId = world.accountId, months = 2): Promise<CashTimeline> => {
  const res = await askFor(accountId, `&months=${months}`);

  expect(res.status).toBe(200);

  return res.body.data;
};

const summarize = ({ entries }: CashTimeline) =>
  entries.map(({ kind, date, amount, balance }) => `${date} ${kind} ${amount} -> ${balance}`);

const unspentOf = ({ entries }: CashTimeline) =>
  entries
    .filter((entry): entry is TimelineCardBill => entry.kind === 'cardBill')
    .map(({ date, unspentBudget }) => `${date} ${unspentBudget.amount}`);

describe('what the timeline lists', () => {
  it('starts at the current balance and goes through everything up to the end of next month', async () => {
    await repeat({ amount: 1200 });
    await buyOnCard(300, '2026-11-05');
    await buyOnCard(80, '2026-11-20');
    await seed({ type: 'Income', shekels: 9000, date: '2026-12-10' });

    const timeline = await loadTimeline();

    expect(timeline).toMatchObject({ today: '2026-11-10', currentBalance: 5000 });
    expect(summarize(timeline)).toEqual([
      '2026-11-15 cardBill -300 -> 4700',
      '2026-11-20 transaction -1200 -> 3500',
      '2026-12-10 transaction 9000 -> 12500',
      '2026-12-15 cardBill -80 -> 12420',
      '2026-12-20 transaction -1200 -> 11220',
    ]);
  });

  it('reaches up to six months ahead', async () => {
    await repeat({ amount: 100 });

    const { entries } = await loadTimeline(world.accountId, 6);

    expect(entries.map(({ date }) => date)).toEqual([
      '2026-11-20',
      '2026-12-20',
      '2027-01-20',
      '2027-02-20',
      '2027-03-20',
      '2027-04-20',
    ]);
  });

  it('carries what the edit window needs, in shekels', async () => {
    await repeat({ amount: 1200.5, installmentCount: 3 });

    const { entries } = await loadTimeline();
    const [saved, planned] = entries as TimelineTransaction[];

    expect(saved.transaction).toMatchObject({
      name: 'Rent',
      amount: 1200.5,
      installment: { number: 1, count: 3 },
      category: { _id: world.expenseCategoryId },
      account: { _id: world.accountId },
      paymentMethod: { _id: world.bankId },
    });
    expect(planned.transaction).toMatchObject({
      amount: 1200.5,
      isVirtual: true,
      installment: { number: 2, count: 3 },
      templateId: expect.any(String),
    });
  });

  it('ends at the projected balance the account already shows', async () => {
    await repeat({ amount: 1200 });
    await buyOnCard(300, '2026-11-05');
    await seed({ shekels: 45.9, date: '2026-11-28' });

    const forecast = await asUser(world.id).get(
      `/api/accounts/${world.accountId}/forecast?year=2026&month=11`
    );
    const { entries } = await loadTimeline(world.accountId, 1);

    expect(entries.pop()?.balance).toBe(forecast.body.data.projectedBalance);
  });

  it('is empty when nothing is expected', async () => {
    expect((await loadTimeline(world.accountId, 6)).entries).toEqual([]);
  });

  it('does not save anything', async () => {
    await repeat({ amount: 100 });
    await setBudget(500, 11);
    const count = async () =>
      (await asUser(world.id).get('/api/transactions/count')).body.data as unknown;
    const before = await count();

    await loadTimeline(world.accountId, 6);

    expect(await count()).toEqual(before);
  });
});

describe('what is left in the budgets', () => {
  it('joins the card bill of its month without counting anything twice', async () => {
    await setBudget(1000, 11);
    await buyOnCard(300, '2026-11-16');
    await repeat({ amount: 200, paymentMethodId: cardId });

    const [bill] = (await loadTimeline()).entries.filter(
      ({ date }) => date === '2026-12-15'
    ) as TimelineCardBill[];

    expect(bill).toMatchObject({
      amount: -1000,
      purchases: { amount: -300, count: 1 },
      recurring: { amount: -200, count: 1 },
      unspentBudget: { amount: 500 },
    });
  });

  it('counts spending from every account, on the primary account only', async () => {
    const savingsId = await createAccount(scope(), { name: 'Savings', balanceCents: 100_000 });
    await setBudget(1000, 11);
    await seed({ shekels: 400, date: '2026-11-03', accountId: savingsId });
    await buyOnCard(50, '2026-11-16');

    expect(unspentOf(await loadTimeline())).toContain('2026-12-15 550');
    expect(await loadTimeline(savingsId)).toMatchObject({ currentBalance: 600, entries: [] });
  });

  it('goes to the primary card rather than the one used most', async () => {
    const primaryId = await createPaymentMethod(scope(), { type: 'Credit Card', billingDay: 2 });
    await PaymentMethod.updateOne({ _id: primaryId }, { isPrimary: true });
    await setBudget(1000, 11);
    await buyOnCard(300, '2026-11-16');

    expect(unspentOf(await loadTimeline())).toEqual(['2026-12-02 700', '2026-12-15 0']);
  });

  it('leaves at the end of the month when no card is in use', async () => {
    await setBudget(1000, 11);
    await seed({ shekels: 150, date: '2026-11-04' });

    expect(summarize(await loadTimeline(world.accountId, 1))).toEqual([
      '2026-11-30 unspentBudget -850 -> 4000',
    ]);
  });

  it('follows the last budgets for months that have none, for up to three months', async () => {
    await setBudget(1000, 8);
    await buyOnCard(1, '2026-11-20');

    expect(unspentOf(await loadTimeline())).toEqual(['2026-11-15 1000', '2026-12-15 999']);

    vi.setSystemTime(new Date('2026-12-10T12:00:00.000Z'));

    expect(unspentOf(await loadTimeline())).toEqual(['2026-12-15 0']);
  });

  it('counts a row that belongs to the month before its date', async () => {
    await setBudget(1000, 12);
    await buyOnCard(1, '2026-12-20');
    await seed({ shekels: 400, date: '2027-01-02', belongToPreviousMonth: true });

    expect(unspentOf(await loadTimeline(world.accountId, 3))).toContain('2027-01-15 599');
  });

  it('ignores a goal, which is saved for rather than spent', async () => {
    await setBudget(700, 11, await createCategory(scope(), 'Savings'));
    await buyOnCard(1, '2026-11-20');

    expect(unspentOf(await loadTimeline())).toEqual(['2026-12-15 0']);
  });
});

describe('who can ask, and for what', () => {
  it('hides accounts of other people', async () => {
    const stranger = await createWorld();

    expect((await askFor(stranger.accountId)).status).toBe(404);
  });

  it.each([
    ['no account', '/api/transactions/timeline'],
    ['an account id that is not one', '/api/transactions/timeline?accountId=abc'],
  ])('rejects %s', async (_label, url) => {
    expect((await asUser(world.id).get(url)).status).toBe(400);
  });

  it.each(['0', '7', '1.5', 'soon'])('rejects %s months', async months => {
    expect((await askFor(world.accountId, `&months=${months}`)).status).toBe(400);
  });

  it('is six months long unless asked otherwise', async () => {
    await repeat({ amount: 100 });

    expect((await askFor(world.accountId, '')).body.data.entries).toHaveLength(6);
  });
});
