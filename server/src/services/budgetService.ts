import {
  CreateBudgetBulkDTO,
  CreateBudgetDTO,
  CreateBudgetForMonthsDTO,
  fromCents,
  GetBudgetsQuery,
  toCents,
  UpdateBudgetDTO,
} from '@lyra/shared';
import mongoose, { Types } from 'mongoose';

import { ApiError } from '../errors/ApiError';
import { IBudget } from '../models/Budget';
import * as budgetRepository from '../repositories/budgetRepository';
import * as analyticsService from './analyticsService';
import { assertCanHoldBudget } from './categoryTreeService';
import { assertRefsBelongToWorkspace } from './workspaceRefsService';

export const findAll = async (workspaceId: string, options: GetBudgetsQuery) => {
  const budgets = await budgetRepository.findMany(workspaceId, options);

  return budgets.map(b => ({ ...b, limit: fromCents(b.limit) }));
};

export const getBudgetById = async (id: string, workspaceId: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest('Invalid budget ID');
  }

  const budget = await budgetRepository.findById(id, workspaceId);

  if (!budget) {
    throw ApiError.notFound('Budgets not found');
  }

  return { ...budget, limit: fromCents(budget.limit) };
};

export const create = async (data: CreateBudgetDTO, userId: string, workspaceId: string) => {
  // month from client is 1-based (1-12); DB stores 0-based (0-11)
  const dbMonth = data.month - 1;

  await assertCanBudgetCategory(data.categoryId, workspaceId);

  const existing = await budgetRepository.findByMonthYearCategory(
    workspaceId,
    data.categoryId,
    data.year,
    dbMonth
  );

  if (existing) {
    throw ApiError.badRequest(
      `Budget already exists for ${data.year}-${String(data.month).padStart(2, '0')}`
    );
  }

  const mapped: Omit<IBudget, '_id'> = {
    userId: new Types.ObjectId(userId),
    workspaceId: new Types.ObjectId(workspaceId),
    categoryId: new Types.ObjectId(data.categoryId),
    year: data.year,
    month: dbMonth,
    limit: toCents(data.limit),
  };

  const created = await budgetRepository.insert(mapped);

  created.limit = fromCents(created.limit);

  void analyticsService
    .track(userId, 'budget_created')
    .catch(err => console.error('Failed to track budget_created:', err));

  return created;
};

export const createBulk = async (
  data: CreateBudgetBulkDTO,
  userId: string,
  workspaceId: string
) => {
  await assertCanBudgetCategory(data.categoryId, workspaceId);

  const budgets: Omit<IBudget, '_id'>[] = [];

  // startMonth/endMonth are 1-based; convert to 0-based for DB
  for (let month1based = data.startMonth; month1based <= data.endMonth; month1based++) {
    const dbMonth = month1based - 1;

    const existing = await budgetRepository.findByMonthYearCategory(
      workspaceId,
      data.categoryId,
      data.year,
      dbMonth
    );

    if (!existing) {
      budgets.push({
        userId: new Types.ObjectId(userId),
        workspaceId: new Types.ObjectId(workspaceId),
        categoryId: new Types.ObjectId(data.categoryId),
        year: data.year,
        month: dbMonth,
        limit: toCents(data.limit),
      });
    }
  }

  if (budgets.length === 0) {
    throw ApiError.badRequest('No new budgets to create - all already exist');
  }

  const created = await budgetRepository.insertMany(budgets);

  void analyticsService
    .track(userId, 'budget_created')
    .catch(err => console.error('Failed to track budget_created:', err));

  return created.map(b => {
    b.limit = fromCents(b.limit);

    return b;
  });
};

export const createForMonths = async (
  data: CreateBudgetForMonthsDTO,
  userId: string,
  workspaceId: string
) => {
  await assertCanBudgetCategory(data.categoryId, workspaceId);

  // months from client are 1-based; DB stores 0-based
  const dbMonths = [...new Set(data.months)].map(month => month - 1);

  const budgets = await budgetRepository.upsertForMonths({
    workspaceId,
    userId,
    categoryId: data.categoryId,
    year: data.year,
    months: dbMonths,
    limit: toCents(data.limit),
  });

  void analyticsService
    .track(userId, 'budget_created')
    .catch(err => console.error('Failed to track budget_created:', err));

  return budgets.map(b => ({ ...b, limit: fromCents(b.limit) }));
};

export const update = async (id: string, data: UpdateBudgetDTO, workspaceId: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest('Invalid budget ID');
  }

  const existing = await budgetRepository.findById(id, workspaceId);

  if (!existing) {
    throw ApiError.notFound('Budgets not found');
  }

  await assertCanHoldBudget(existing.categoryId.toString(), workspaceId);

  const mapped: Partial<IBudget> = {};

  if (data.limit !== undefined) mapped.limit = toCents(data.limit);

  const updated = await budgetRepository.updateById(id, mapped, workspaceId);

  if (!updated) {
    throw ApiError.internal('Unexpected error updating budget');
  }

  return { ...updated, limit: fromCents(updated.limit) };
};

export const deleteBudget = async (id: string, workspaceId: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest('Invalid budget ID');
  }

  const existing = await budgetRepository.findById(id, workspaceId);

  if (!existing) {
    throw ApiError.notFound('Budgets not found');
  }

  await assertCanHoldBudget(existing.categoryId.toString(), workspaceId);

  const deleted = await budgetRepository.remove(id, workspaceId);

  if (!deleted) {
    throw ApiError.internal('Unexpected error deleting budget');
  }

  return { ...deleted, limit: fromCents(deleted.limit) };
};

const assertCanBudgetCategory = async (categoryId: string, workspaceId: string) => {
  await assertRefsBelongToWorkspace(workspaceId, { categoryIds: [categoryId] });
  await assertCanHoldBudget(categoryId, workspaceId);
};
