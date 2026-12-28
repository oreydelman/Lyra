import { fromCents, MovableExpensePage, MoveExpensesDTO } from '@lyra/shared';

import { ApiError } from '../../errors/ApiError';
import * as categoryRepository from '../../repositories/categoryRepository';
import * as transactionRepository from '../../repositories/transactionRepository';
import * as analyticsService from '../analyticsService';
import { getCategoryById } from '../categoryService';
import { invalidateQuickChipsCache } from './quickChipsService';

const PAGE_SIZE = 50;

// Lists what is saved on this exact category. For an umbrella that is its general expenses.
export const listMovableExpenses = async (
  categoryId: string,
  workspaceId: string,
  skip: number
): Promise<MovableExpensePage> => {
  await getCategoryById(categoryId, workspaceId);

  const [rows, total] = await Promise.all([
    transactionRepository.findExpensesOfCategory(workspaceId, categoryId, {
      skip,
      limit: PAGE_SIZE,
    }),
    transactionRepository.countExpensesOfCategory(workspaceId, categoryId),
  ]);

  return {
    expenses: rows.map(row => ({
      _id: row._id.toString(),
      name: row.name ?? '',
      amount: fromCents(row.amount),
      date: row.date ? new Date(row.date).toISOString() : '',
    })),
    total,
    hasMore: skip + rows.length < total,
  };
};

export const moveExpenses = async (
  fromCategoryId: string,
  { transactionIds, toCategoryId }: MoveExpensesDTO,
  userId: string,
  workspaceId: string
) => {
  await getCategoryById(fromCategoryId, workspaceId);

  const destination = await categoryRepository.findById(toCategoryId, workspaceId);

  if (!destination || destination.type !== 'Expense' || toCategoryId === fromCategoryId) {
    throw ApiError.badRequest('INVALID_DESTINATION');
  }

  const { modifiedCount } = await transactionRepository.moveExpensesToCategory(
    workspaceId,
    transactionIds,
    fromCategoryId,
    toCategoryId
  );

  invalidateQuickChipsCache(workspaceId);
  void analyticsService
    .track(userId, 'transaction_updated')
    .catch(err => console.error('Failed to track transaction_updated:', err));

  return { movedCount: modifiedCount };
};
