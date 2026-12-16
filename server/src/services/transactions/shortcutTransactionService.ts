import { ApiError } from '../../errors/ApiError';
import * as accountRepository from '../../repositories/accountRepository';
import { ShortcutTransactionDTO } from '../../schemas/shortcutSchemas';
import { resolveWorkspaceForCategory } from '../shortcutService';
import { resolveWorkspaceForRequest } from '../workspaceService';
import * as transactionService from './transactionService';

export const createShortcutTransaction = async (
  userId: string,
  { amount, merchant, date, categoryId, note }: ShortcutTransactionDTO
) => {
  const workspaceId = await resolveWorkspace(userId, categoryId);
  const primaryAccount = await accountRepository.findPrimary(workspaceId);

  if (!primaryAccount) {
    throw ApiError.badRequest('No primary account found for this workspace');
  }

  return transactionService.create(
    {
      type: 'Expense',
      amount,
      date,
      categoryId,
      note,
      name: merchant,
      accountId: primaryAccount._id.toString(),
    },
    userId,
    workspaceId
  );
};

const resolveWorkspace = async (userId: string, categoryId?: string) =>
  categoryId
    ? resolveWorkspaceForCategory(userId, categoryId)
    : (await resolveWorkspaceForRequest(userId)).toString();
