import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { runRecurringTransactionsJob } from '../../../src/jobs/recurringTransactionsJob';
import { loadReferenceData } from '../../../src/mcp/readModel';
import { runReadOnly } from '../../../src/mcp/readOnlyGuard';
import Account from '../../../src/models/Account';
import RecurringTemplate from '../../../src/models/RecurringTemplate';
import * as transactionRepository from '../../../src/repositories/transactionRepository';
import { asUser } from '../helpers/api';
import { createPaymentMethod, createWorld, seedTransaction, World } from '../helpers/factories';

const TODAY = new Date('2026-11-10T09:00:00.000Z');
const TOMORROW = new Date('2026-11-11T09:00:00.000Z');

const scope = (world: World) => ({ userId: world.id, workspaceId: world.workspaceId });

const openApp = async (world: World) => {
  const res = await asUser(world.id).get('/api/accounts');

  expect(res.status).toBe(200);

  return res.body.data.find((account: { _id: string }) => account._id === world.accountId)
    .balance as number;
};

const storedBalance = async (world: World) =>
  (await Account.findById(world.accountId).lean())!.balance;

const seedExpense = (world: World, date: string, overrides: { paymentMethodId?: string } = {}) =>
  seedTransaction({
    ...scope(world),
    accountId: world.accountId,
    categoryId: world.expenseCategoryId,
    type: 'Expense',
    amountCents: 5000,
    date,
    ...overrides,
  });

const createCardPurchase = async (world: World, billingDay: number) => {
  const cardId = await createPaymentMethod(scope(world), { type: 'Credit Card', billingDay });
  await seedExpense(world, '2026-11-03', { paymentMethodId: cardId });

  return cardId;
};

const countRecalculations = () => vi.spyOn(transactionRepository, 'findForBalances');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(TODAY);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('opening the app', () => {
  it('counts a scheduled expense once its day arrives, without any nightly job', async () => {
    const world = await createWorld();
    await seedExpense(world, '2026-11-11');

    expect(await openApp(world)).toBe(0);

    vi.setSystemTime(TOMORROW);

    expect(await openApp(world)).toBe(-50);
    expect(await storedBalance(world)).toBe(-5000);
  });

  it('counts a card purchase on the card’s billing day', async () => {
    const world = await createWorld();
    await createCardPurchase(world, 11);

    expect(await openApp(world)).toBe(0);

    vi.setSystemTime(TOMORROW);

    expect(await openApp(world)).toBe(-50);
  });

  it('starts a new day at 21:00 UTC, when it is midnight in Israel in summer', async () => {
    const world = await createWorld();
    await seedExpense(world, '2026-11-11');
    await openApp(world);

    vi.setSystemTime(new Date('2026-11-10T20:59:00.000Z'));
    expect(await openApp(world)).toBe(0);

    vi.setSystemTime(new Date('2026-11-10T21:01:00.000Z'));
    expect(await openApp(world)).toBe(-50);
  });

  it('calculates once a day, however many times the app is opened', async () => {
    const world = await createWorld();
    await seedExpense(world, '2026-11-05');
    const recalculations = countRecalculations();

    await Promise.all([openApp(world), openApp(world), openApp(world)]);
    expect(await openApp(world)).toBe(-50);
    expect(recalculations).toHaveBeenCalledTimes(1);

    vi.setSystemTime(TOMORROW);
    await openApp(world);
    expect(recalculations).toHaveBeenCalledTimes(2);
  });

  it('still answers when the calculation fails, and tries again next time', async () => {
    const world = await createWorld();
    await seedExpense(world, '2026-11-05');
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    countRecalculations().mockRejectedValueOnce(new Error('database is busy'));

    expect(await openApp(world)).toBe(0);
    expect(logged).toHaveBeenCalled();
    expect(await openApp(world)).toBe(-50);
  });

  it('keeps a balance that was saved while the calculation was running', async () => {
    const world = await createWorld();
    await seedExpense(world, '2026-11-05');
    const findForBalances = transactionRepository.findForBalances;
    countRecalculations().mockImplementationOnce(async (...args) => {
      const transactions = await findForBalances(...args);
      await Account.updateOne({ _id: world.accountId }, { balance: 12300 });

      return transactions;
    });

    expect(await openApp(world)).toBe(123);
  });
});

describe('changes that move the balance after it was calculated today', () => {
  it('follows a CSV import', async () => {
    const world = await createWorld();
    await openApp(world);

    const res = await asUser(world.id).post('/api/import/transactions', {
      accountId: world.accountId,
      paymentMethodId: world.bankId,
      rows: [{ date: '2026-11-05', name: 'Groceries', amount: 50 }],
    });

    expect(res.body.data.inserted).toBe(1);
    expect(await openApp(world)).toBe(-50);
  });

  it('follows a new billing day on a card', async () => {
    const world = await createWorld();
    const cardId = await createCardPurchase(world, 28);
    expect(await openApp(world)).toBe(0);

    const res = await asUser(world.id).put(`/api/payment-methods/${cardId}`, { billingDay: 9 });

    expect(res.status).toBe(200);
    expect(await openApp(world)).toBe(-50);
  });

  it('follows purchases moved to another payment method when a card is deleted', async () => {
    const world = await createWorld();
    const cardId = await createCardPurchase(world, 28);
    expect(await openApp(world)).toBe(0);

    const res = await asUser(world.id).delete(`/api/payment-methods/${cardId}`, {
      replacementId: world.bankId,
    });

    expect(res.status).toBe(200);
    expect(await openApp(world)).toBe(-50);
  });
});

describe('the billing day chosen during onboarding', () => {
  it('moves the card’s existing purchases', async () => {
    const world = await createWorld();
    await createCardPurchase(world, 28);
    expect(await openApp(world)).toBe(0);

    const res = await asUser(world.id).patch('/api/users/me', {
      hasCompletedOnboarding: true,
      billingDay: 9,
    });

    expect(res.status).toBe(200);
    expect(await openApp(world)).toBe(-50);
  });
});

describe('the nightly recurring job', () => {
  const createDueTemplate = async (world: World) => {
    const res = await asUser(world.id).post('/api/recurring-templates/with-transactions', {
      type: 'Expense',
      name: 'Rent',
      amount: 50,
      accountId: world.accountId,
      categoryId: world.expenseCategoryId,
      paymentMethodId: world.bankId,
      frequency: 'Monthly',
      dayOfMonth: 11,
      startDate: '2026-11-01',
    });

    expect(res.status).toBe(201);
  };

  it('records what is due and leaves the balance to the next open', async () => {
    const world = await createWorld();
    await createDueTemplate(world);
    vi.setSystemTime(TOMORROW);
    expect(await openApp(world)).toBe(0);

    const summary = await runRecurringTransactionsJob();

    expect(summary.failed).toBe(0);
    expect(summary.users.find(user => user.userId === world.id)?.createdTxIds).toHaveLength(1);
    expect(await openApp(world)).toBe(-50);
  });

  it('does not calculate balances itself', async () => {
    const world = await createWorld();
    await createDueTemplate(world);
    vi.setSystemTime(TOMORROW);
    const recalculations = countRecalculations();

    await runRecurringTransactionsJob();

    expect(await RecurringTemplate.countDocuments({ userId: world.id })).toBe(1);
    expect(recalculations).not.toHaveBeenCalled();
  });
});

describe('reading through the AI connector', () => {
  it('returns today’s balance without writing anything', async () => {
    const world = await createWorld();
    await seedExpense(world, '2026-11-05');

    const { accounts } = await runReadOnly(() => loadReferenceData(world.workspaceId));

    expect(accounts.find(account => String(account._id) === world.accountId)!.balance).toBe(-5000);
    expect(await storedBalance(world)).toBe(0);
  });
});
