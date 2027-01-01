import { beforeEach, expect, it } from 'vitest';

import { asUser } from '../helpers/api';
import { createWorld, seedTransaction, World } from '../helpers/factories';

let world: World;

beforeEach(async () => {
  world = await createWorld();
});

const spend = (shekels: number, date: string) =>
  seedTransaction({
    userId: world.id,
    workspaceId: world.workspaceId,
    accountId: world.accountId,
    categoryId: world.expenseCategoryId,
    paymentMethodId: world.bankId,
    type: 'Expense',
    amountCents: shekels * 100,
    date,
  });

const getReport = async (month: string) => {
  const res = await asUser(world.id).get(`/api/monthly-report/eligibility?month=${month}`);
  expect(res.status).toBe(200);

  return res.body.data;
};

it('leaves an expense from the 1st to its own month', async () => {
  await spend(200, '2027-01-01');
  expect(await getReport('2026-12')).toEqual({ shouldShow: false });

  await spend(50, '2026-12-01');
  await spend(30, '2026-12-31');
  const { summary } = await getReport('2026-12');
  expect(summary.expenseCount).toBe(2);
  expect(summary.topCategories).toEqual([expect.objectContaining({ amount: 80 })]);
});
