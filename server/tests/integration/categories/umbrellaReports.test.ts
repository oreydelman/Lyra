import { Types } from 'mongoose';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as merchantRulesService from '../../../src/services/merchantRulesService';
import { generatePendingTransactions } from '../../../src/services/recurringTemplateService';
import { getShortcutCategories } from '../../../src/services/shortcutService';
import { asUser } from '../helpers/api';
import { createPaymentMethod, createWorld, seedTransaction, World } from '../helpers/factories';
import {
  addCategory,
  countExpenses,
  createUmbrella,
  moveCategory,
  rememberShop,
  setBudget,
  spend,
} from '../helpers/subCategories';

let world: World;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-20T09:00:00.000Z'));
  world = await createWorld();
});

afterEach(() => {
  vi.useRealTimers();
});

const read = async (url: string) => (await asUser(world.id).get(url)).body.data;

const addRecurring = (categoryId: string) =>
  asUser(world.id).post('/api/recurring-templates/with-transactions', {
    name: 'Spa',
    type: 'Expense',
    amount: 300,
    frequency: 'Monthly',
    startDate: '2026-11-15',
    dayOfMonth: 15,
    accountId: world.accountId,
    categoryId,
    paymentMethodId: world.bankId,
  });

const readTotals = async () => ({
  accounts: await read('/api/accounts'),
  november: await read('/api/transactions/summary?year=2026&month=11'),
  december: await read('/api/transactions/summary?year=2026&month=12'),
  year: await read('/api/transactions/summary?year=2026'),
  calendar: await read(
    `/api/transactions/calendar?from=2026-12-01&to=2027-01-31&accountId=${world.accountId}`
  ),
  fixed: (await read('/api/recurring-templates/fixed-expenses')).totals,
  counts: await read('/api/transactions/count'),
});

describe('money stays where it was', () => {
  it('gives the same totals, balances, card bills and forecast after grouping', async () => {
    const lisaId = await addCategory(world, 'ליסה');
    const giftsId = await addCategory(world, 'מתנות');
    const cardId = await createPaymentMethod(
      { userId: world.id, workspaceId: world.workspaceId },
      { type: 'Credit Card', billingDay: 10 }
    );
    await spend(world, lisaId, 400);
    await spend(world, giftsId, 240, '2026-11-08');
    await seedTransaction({
      userId: world.id,
      workspaceId: world.workspaceId,
      type: 'Expense',
      amountCents: 12_345,
      date: '2026-12-12',
      accountId: world.accountId,
      categoryId: giftsId,
      paymentMethodId: cardId,
    });
    await addRecurring(giftsId);

    const before = await readTotals();
    await moveCategory(world, giftsId, lisaId);
    const after = await readTotals();

    expect(after).toEqual(before);
  });

  it('keeps generating a recurring item once a month after its category moves', async () => {
    const lisaId = await addCategory(world, 'ליסה');
    const careId = await addCategory(world, 'טיפוח');
    await addRecurring(careId);
    await moveCategory(world, careId, lisaId);

    vi.setSystemTime(new Date('2027-01-16T09:00:00.000Z'));
    await generatePendingTransactions(world.id);
    await generatePendingTransactions(world.id);

    expect(await countExpenses(careId)).toBe(3);
  });

  it('remembers shops for a sub', async () => {
    const { subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);
    await rememberShop(world, 'hummus', subIds[0]);

    const rule = await merchantRulesService.lookupRule(world.id, 'Hummus');

    expect(String(rule?.categoryId)).toBe(subIds[0]);
  });
});

interface Trend {
  categoryId: string;
  isGeneral?: boolean;
  months: { total: number; budget: number | null; outsideBudget?: number }[];
  subs?: Trend[];
}

const readTrend = async (id: string, endMonth = '2026-12') => {
  const trends = await read(`/api/transactions/category-trends?endMonth=${endMonth}&months=2`);

  return (trends.categories as Trend[]).find(trend => trend.categoryId === id);
};

const lastMonth = (trend?: Trend) => trend?.months[trend.months.length - 1];

describe('adding up an umbrella', () => {
  it('counts general spending, and keeps subs without a budget apart', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים', 'מתנות', 'טיפוח']);
    await setBudget(world, subIds[0], 800);
    await setBudget(world, subIds[1], 500);
    await spend(world, id, 90);
    await spend(world, subIds[0], 910);
    await spend(world, subIds[1], 240);
    await spend(world, subIds[2], 350);

    const trend = await readTrend(id);

    expect(lastMonth(trend)).toMatchObject({ total: 1590, budget: 1300, outsideBudget: 350 });
    expect(trend?.subs?.map(sub => [sub.categoryId, lastMonth(sub)?.total])).toEqual([
      [subIds[0], 910],
      [subIds[2], 350],
      [subIds[1], 240],
      [id, 90],
    ]);
    expect(trend?.subs?.[3].isGeneral).toBe(true);
  });

  it('has no budget when no sub has one, and no general part without expenses', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);
    await spend(world, subIds[0], 100);

    const trend = await readTrend(id);

    expect(lastMonth(trend)).toMatchObject({ total: 100, budget: null });
    expect(trend?.subs).toHaveLength(1);
  });

  it('works across the change of year', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);
    await setBudget(world, subIds[0], 800, { month: 12 });
    await setBudget(world, subIds[0], 900, { year: 2027, month: 1 });
    await spend(world, subIds[0], 100, '2026-12-31');
    await spend(world, subIds[0], 200, '2027-01-01');

    const trend = await readTrend(id, '2027-01');

    expect(trend?.months.map(({ total, budget }) => [total, budget])).toEqual([
      [100, 800],
      [200, 900],
    ]);
  });

  it('shows one line per umbrella in the monthly report', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים', 'מתנות']);
    await setBudget(world, subIds[0], 100);
    await spend(world, id, 30);
    await spend(world, subIds[0], 60);
    await spend(world, subIds[1], 500);
    await spend(world, world.expenseCategoryId, 200);

    const report = await read('/api/monthly-report/eligibility?month=2026-12');

    expect(
      report.summary.topCategories.map((c: { categoryId: string; amount: number }) => [
        c.categoryId,
        c.amount,
      ])
    ).toEqual([
      [id, 590],
      [world.expenseCategoryId, 200],
    ]);
    expect(report.summary.topCategories[0]).toMatchObject({ budget: 100, outsideBudget: 500 });
    expect(report.summary.topCategories[1]).not.toHaveProperty('outsideBudget');
  });

  it('names subs in full on the phone shortcut', async () => {
    await createUmbrella(world, 'ליסה', ['דייטים']);

    const names = (await getShortcutCategories(world.id)).map(category => category.name);

    expect(names).toContain('ליסה');
    expect(names).toContain('ליסה · דייטים');
    expect(names).not.toContain('דייטים');
  });
});

describe('moving several expenses', () => {
  it('lists only what sits on the category itself, newest first', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);
    await spend(world, id, 10, '2026-12-01');
    await spend(world, id, 20, '2026-12-09');
    await spend(world, subIds[0], 30);

    const page = await read(`/api/categories/${id}/expenses`);

    expect(page).toMatchObject({ total: 2, hasMore: false });
    expect(page.expenses.map((e: { amount: number }) => e.amount)).toEqual([20, 10]);
    expect((await read(`/api/categories/${id}/expenses?skip=1`)).expenses).toHaveLength(1);
  });

  it('moves the chosen ones and nothing else', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);
    const first = await spend(world, id, 10);
    await spend(world, id, 20);
    const elsewhere = await spend(world, world.expenseCategoryId, 30);

    const res = await asUser(world.id).post(`/api/categories/${id}/expenses/move`, {
      transactionIds: [first, elsewhere],
      toCategoryId: subIds[0],
    });

    expect(res.body.data).toEqual({ movedCount: 1 });
    expect(await countExpenses(subIds[0])).toBe(1);
    expect(await countExpenses(world.expenseCategoryId)).toBe(1);
  });

  it('refuses an income category or one of another household', async () => {
    const other = await createWorld();
    const id = await spend(world, world.expenseCategoryId, 10);
    const move = (toCategoryId: string) =>
      asUser(world.id).post(`/api/categories/${world.expenseCategoryId}/expenses/move`, {
        transactionIds: [id],
        toCategoryId,
      });

    expect((await move(world.incomeCategoryId)).status).toBe(400);
    expect((await move(other.expenseCategoryId)).status).toBe(400);
    expect((await move(new Types.ObjectId().toString())).status).toBe(400);
  });
});
