import { ClientSession } from 'mongoose';

import { MCP_CONFIG } from '../../../config/mcp';
import { ApiError } from '../../../errors/ApiError';
import { IMcpCategoryBatch, IMcpCategoryChange } from '../../../models/McpCategoryBatch';
import * as categoryRepository from '../../../repositories/categoryRepository';
import * as mcpCategoryBatchRepository from '../../../repositories/mcpCategoryBatchRepository';
import * as recurringTemplateRepository from '../../../repositories/recurringTemplateRepository';
import * as transactionRepository from '../../../repositories/transactionRepository';
import { isObjectId, toObjectIdOrNull } from '../../../utils/objectId';
import { runInTransaction } from '../../../utils/runInTransaction';
import { invalidateQuickChipsCache } from '../../transactions/quickChipsService';
import * as mcpAuditService from '../mcpAuditService';
import { assertWithinDailyLimit } from './dailyLimit';
import { EditorIdentity, requireEditingPermission } from './editingPermission';

export interface BatchResult {
  batch: IMcpCategoryBatch;
  // The same call was already done before, so this is its first result and nothing changed now.
  isRepeat: boolean;
}

const PREVIEW_IS_GONE =
  'There is no such preview. It may be more than an hour old. Nothing was changed. Make a new preview.';

export const saveCategoryChanges = async (
  previewId: string,
  identity: EditorIdentity
): Promise<BatchResult> => {
  const result = await runInTransaction(session => saveInOneStep(previewId, identity, session));

  invalidateQuickChipsCache(identity.workspaceId);

  return result;
};

const saveInOneStep = async (
  previewId: string,
  identity: EditorIdentity,
  session: ClientSession
): Promise<BatchResult> => {
  const connection = await requireEditingPermission(identity, session);
  const batch = isObjectId(previewId)
    ? await mcpCategoryBatchRepository.findOne(toObjectIdOrNull(previewId)!, identity, session)
    : null;

  if (!batch || !batch.connectionId.equals(connection._id)) {
    throw ApiError.notFound(PREVIEW_IS_GONE);
  }

  if (batch.status !== 'previewed') {
    return { batch, isRepeat: true };
  }

  await assertWithinDailyLimit(connection._id, batch.changes.length, session);
  await assertCategoriesStillFit(batch, session);

  for (const change of batch.changes) {
    await applyChange(change, identity.workspaceId, session);
  }

  const savedAt = new Date();
  const expiresAt = new Date(savedAt.getTime() + MCP_CONFIG.categoryHistoryTtlMs);

  await mcpCategoryBatchRepository.markSaved(batch, { savedAt, expiresAt }, session);
  await mcpAuditService.recordCategoryBatch(
    'MCP_CATEGORIES_CHANGED',
    {
      batchId: batch._id,
      connectionId: batch.connectionId,
      userId: identity.userId,
      count: batch.changes.length,
    },
    session
  );

  return { batch: { ...batch, status: 'saved', savedAt, expiresAt }, isRepeat: false };
};

// Expenses move only between expense categories. Savings feed goals, so they are closed both ways.
const assertCategoriesStillFit = async (
  { workspaceId, changes }: IMcpCategoryBatch,
  session: ClientSession
) => {
  const categories = await categoryRepository.findByIds(
    changes.flatMap(({ fromCategoryId, toCategoryId }) => [
      ...(fromCategoryId ? [fromCategoryId] : []),
      toCategoryId,
    ]),
    workspaceId.toString(),
    session
  );
  const typesById = new Map(categories.map(({ _id, type }) => [String(_id), type]));
  const misfit = changes.find(
    ({ fromCategoryId, toCategoryId }) =>
      typesById.get(String(toCategoryId)) !== 'Expense' ||
      typesById.get(String(fromCategoryId)) === 'Savings'
  );

  if (misfit) {
    throw ApiError.conflict(
      `A category of "${misfit.name}" was changed or deleted after the preview, so nothing was saved. Read the categories again and make a new preview.`
    );
  }
};

const applyChange = async (
  change: IMcpCategoryChange,
  workspaceId: string,
  session: ClientSession
) => {
  const repository = change.kind === 'series' ? recurringTemplateRepository : transactionRepository;
  const isChanged = await repository.changeExpenseCategory(
    {
      id: change.targetId,
      from: change.fromCategoryId,
      to: change.toCategoryId,
      seenAt: change.seenAt,
    },
    workspaceId,
    session
  );

  if (!isChanged) {
    throw ApiError.conflict(
      `"${change.name}" (${change.targetId}) was edited or deleted after the preview, so nothing in this list was saved. Read the transactions again and make a new preview.`
    );
  }
};
