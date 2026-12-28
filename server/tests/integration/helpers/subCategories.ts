import { Types } from 'mongoose';

import Budget from '../../../src/models/Budget';
import Category from '../../../src/models/Category';
import MerchantRule from '../../../src/models/MerchantRule';
import Transaction from '../../../src/models/Transaction';
import { asUser } from './api';
import { createCategory, seedTransaction, World } from './factories';

export const addCategory = (world: World, name: string, type?: 'Income' | 'Savings') =>
  createCategory({ userId: world.id, workspaceId: world.workspaceId }, type ?? 'Expense', name);

export const addSubs = (
  world: World,
  umbrellaId: string,
  names: string[],
  extra: { budgetTo?: number } = {}
) =>
  asUser(world.id).post(`/api/categories/${umbrellaId}/subs`, {
    subs: names.map(name => ({ name })),
    ...extra,
  });

export const createUmbrella = async (world: World, name: string, subNames: string[]) => {
  const id = await addCategory(world, name);
  const res = await addSubs(world, id, subNames);

  return { id, subIds: (res.body.data as { _id: string }[]).map(sub => sub._id) };
};

export const moveCategory = (
  world: World,
  id: string,
  parentId: string | null,
  extra: { takesUmbrellaBudget?: boolean } = {}
) => asUser(world.id).put(`/api/categories/${id}/parent`, { parentId, ...extra });

export const spend = (world: World, categoryId: string, amount: number, date = '2026-12-05') =>
  seedTransaction({
    userId: world.id,
    workspaceId: world.workspaceId,
    type: 'Expense',
    amountCents: amount * 100,
    date,
    accountId: world.accountId,
    categoryId,
    paymentMethodId: world.bankId,
  });

export const setBudget = (
  world: World,
  categoryId: string,
  limit: number,
  { year = 2026, month = 12 }: { year?: number; month?: number } = {}
) => asUser(world.id).post('/api/budgets', { categoryId, year, month, limit });

export const readBudgets = async (categoryId: string) =>
  (
    await Budget.find({ categoryId: new Types.ObjectId(categoryId) })
      .sort({ year: 1, month: 1 })
      .lean()
  ).map(({ year, month, limit }) => `${year}-${month + 1}: ${limit / 100}`);

export const countExpenses = (categoryId: string) =>
  Transaction.countDocuments({ category: new Types.ObjectId(categoryId) });

export const readCategory = (id: string) => Category.findById(id).lean();

export const rememberShop = (world: World, matchKey: string, categoryId: string) =>
  MerchantRule.create({
    userId: new Types.ObjectId(world.id),
    matchKey,
    categoryId: new Types.ObjectId(categoryId),
  });
