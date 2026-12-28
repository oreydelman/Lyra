import {
  collectUmbrellaIds,
  CreateCategoryDTO,
  DeleteCategoryQuery,
  ReplaceCategoryDTO,
  UpdateCategoryDTO,
} from '@lyra/shared';
import { Types } from 'mongoose';

import { ApiError } from '../errors/ApiError';
import { ICategory } from '../models/Category';
import * as categoryRepository from '../repositories/categoryRepository';
import * as goalRepository from '../repositories/goalRepository';
import * as transactionRepository from '../repositories/transactionRepository';
import * as analyticsService from './analyticsService';
import * as categoryTreeService from './categoryTreeService';

const FREQUENT_WINDOW_DAYS = 60;
const FREQUENT_MIN_USES = 3;
const FREQUENT_MAX = 3;

export const findAll = async (workspaceId: string, userId: string) => {
  const sinceDate = new Date(Date.now() - FREQUENT_WINDOW_DAYS * 24 * 60 * 60 * 1000);

  const [categories, usageCounts] = await Promise.all([
    categoryRepository.findMany(workspaceId),
    categoryRepository.findUsageCountsSince(workspaceId, sinceDate),
  ]);

  const withCounts = categories.map(c => ({
    ...c,
    usageCount: usageCounts.get(c._id.toString()) ?? 0,
  }));

  const umbrellaIds = collectUmbrellaIds(categories);
  const umbrellasWithGeneral = await transactionRepository.findCategoriesInUse(workspaceId, [
    ...umbrellaIds,
  ]);
  const frequentIds = new Set(
    withCounts
      .filter(c => c.usageCount >= FREQUENT_MIN_USES && !umbrellaIds.has(c._id.toString()))
      .sort((a, b) => b.usageCount - a.usageCount || a.name.localeCompare(b.name))
      .slice(0, FREQUENT_MAX)
      .map(c => c._id.toString())
  );

  return withCounts
    .map(c => ({
      ...c,
      isFrequent: frequentIds.has(c._id.toString()),
      ...(umbrellaIds.has(c._id.toString()) && {
        hasGeneralExpenses: umbrellasWithGeneral.has(c._id.toString()),
      }),
    }))
    .sort((a, b) => {
      if (a.isFrequent !== b.isFrequent) {
        return a.isFrequent ? -1 : 1;
      }

      if (a.isFrequent && b.isFrequent) {
        return b.usageCount - a.usageCount || a.name.localeCompare(b.name);
      }

      return a.name.localeCompare(b.name);
    });
};

export const getCategoryById = async (id: string, workspaceId: string) => {
  const category = await categoryRepository.findById(id, workspaceId);

  if (!category) {
    throw ApiError.notFound('Category not found');
  }

  return category;
};

export const create = async (
  categoryDetails: CreateCategoryDTO,
  userId: string,
  workspaceId: string
) => {
  if (categoryDetails.type === 'Savings') {
    throw ApiError.badRequest('SAVINGS_CATEGORY_REQUIRES_GOAL');
  }

  const mapped: Omit<ICategory, '_id'> = {
    key: categoryDetails.key,
    name: categoryDetails.name,
    type: categoryDetails.type,
    color: categoryDetails.color ?? '#9ca3af',
    icon: categoryDetails.icon ?? '',
    userId: new Types.ObjectId(userId),
    workspaceId: new Types.ObjectId(workspaceId),
  };

  const created = await categoryRepository.insert(mapped);

  void analyticsService
    .track(userId, 'category_created')
    .catch(err => console.error('Failed to track category_created:', err));

  return created;
};

export const update = async (
  id: string,
  updatedCategoryDetails: UpdateCategoryDTO,
  workspaceId: string
) => {
  if (updatedCategoryDetails.type === 'Savings') {
    throw ApiError.badRequest('SAVINGS_CATEGORY_REQUIRES_GOAL');
  }

  const mapped: Partial<ICategory> = {};

  if (updatedCategoryDetails.name !== undefined) mapped.name = updatedCategoryDetails.name;
  if (updatedCategoryDetails.type !== undefined) mapped.type = updatedCategoryDetails.type;
  if (updatedCategoryDetails.color !== undefined) mapped.color = updatedCategoryDetails.color;
  if (updatedCategoryDetails.icon !== undefined) mapped.icon = updatedCategoryDetails.icon;

  await assertTreeAllowsUpdate(id, mapped, workspaceId);

  const updated = await categoryRepository.updateById(id, mapped, workspaceId);

  if (!updated) {
    throw ApiError.notFound('Category not found');
  }

  return updated;
};

const assertTreeAllowsUpdate = async (
  id: string,
  { name, type }: Partial<ICategory>,
  workspaceId: string
) => {
  const category = await getCategoryById(id, workspaceId);

  if (type !== undefined) {
    await categoryTreeService.assertTypeCanChange(category, type, workspaceId);
  }

  if (name !== undefined) {
    await categoryTreeService.assertNameCanChange(category, name, workspaceId);
  }
};

export const deleteCategory = async (
  id: string,
  workspaceId: string,
  options: Partial<DeleteCategoryQuery> = {}
) => {
  await assertNotLinkedToGoal(id, workspaceId);

  const category = await getCategoryById(id, workspaceId);

  if (category.parentId) {
    return categoryTreeService.deleteSub(category, options, workspaceId);
  }

  if (await categoryRepository.hasSubs(id, workspaceId)) {
    return categoryTreeService.deleteUmbrella(category, options, workspaceId);
  }

  return categoryTreeService.deleteRegular(category, options, workspaceId);
};

export const replace = async (
  id: string,
  replacement: ReplaceCategoryDTO,
  userId: string,
  workspaceId: string
) => {
  await assertNotLinkedToGoal(id, workspaceId);

  const category = await getCategoryById(id, workspaceId);
  const created = await categoryTreeService.replaceRegular(
    category,
    replacement,
    userId,
    workspaceId
  );

  void analyticsService
    .track(userId, 'category_created')
    .catch(err => console.error('Failed to track category_created:', err));

  return created;
};

const assertNotLinkedToGoal = async (id: string, workspaceId: string) => {
  const linkedGoal = await goalRepository.findByCategoryId(id, workspaceId);

  if (linkedGoal) {
    throw ApiError.badRequest(
      `CATEGORY_LINKED_TO_GOAL:${linkedGoal._id.toString()}:${linkedGoal.name}`
    );
  }
};
