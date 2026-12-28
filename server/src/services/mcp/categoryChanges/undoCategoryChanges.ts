import { ClientSession, Types } from 'mongoose';

import { ApiError } from '../../../errors/ApiError';
import {
  IMcpCategoryBatch,
  IMcpCategoryChange,
  UndoSkipReason,
} from '../../../models/McpCategoryBatch';
import * as categoryRepository from '../../../repositories/categoryRepository';
import * as mcpCategoryBatchRepository from '../../../repositories/mcpCategoryBatchRepository';
import * as recurringTemplateRepository from '../../../repositories/recurringTemplateRepository';
import * as transactionRepository from '../../../repositories/transactionRepository';
import { isObjectId, toObjectIdOrNull } from '../../../utils/objectId';
import { runInTransaction } from '../../../utils/runInTransaction';
import { invalidateQuickChipsCache } from '../../transactions/quickChipsService';
import * as mcpAuditService from '../mcpAuditService';
import { EditorIdentity, requireEditingPermission } from './editingPermission';
import type { BatchResult } from './saveCategoryChanges';

const BATCH_IS_GONE = 'There is no such saved batch in this household. Nothing was changed.';

// Through an assistant: only batches of the same person's AI, and only while editing is on.
export const undoThroughAssistant = (batchId: string, identity: EditorIdentity) =>
  undo(batchId, identity.workspaceId, identity.userId, async session => {
    await requireEditingPermission(identity, session);

    return { userId: identity.userId };
  });

// In Lyra: any member of the household, for any batch in it, whether or not editing is still on.
export const undoInApp = (batchId: string, workspaceId: string, userId: string) =>
  undo(batchId, workspaceId, userId, async () => ({}));

const undo = async (
  batchId: string,
  workspaceId: string,
  actorId: string,
  authorize: (session: ClientSession) => Promise<{ userId?: string }>
): Promise<BatchResult> => {
  const result = await runInTransaction(async session => {
    const owner = await authorize(session);
    const batch = isObjectId(batchId)
      ? await mcpCategoryBatchRepository.findOne(
          toObjectIdOrNull(batchId)!,
          { workspaceId, ...owner },
          session
        )
      : null;

    if (!batch || batch.status === 'previewed') {
      throw ApiError.notFound(BATCH_IS_GONE);
    }

    return batch.status === 'undone'
      ? { batch, isRepeat: true }
      : { batch: await restoreBatch(batch, actorId, session), isRepeat: false };
  });

  invalidateQuickChipsCache(workspaceId);

  return result;
};

const restoreBatch = async (
  batch: IMcpCategoryBatch,
  actorId: string,
  session: ClientSession
): Promise<IMcpCategoryBatch> => {
  const categories = await categoryRepository.findByIds(
    batch.changes.flatMap(({ fromCategoryId }) => (fromCategoryId ? [fromCategoryId] : [])),
    batch.workspaceId.toString(),
    session
  );
  const usableIds = new Set(
    categories.filter(({ type }) => type === 'Expense').map(({ _id }) => String(_id))
  );
  const skipped: NonNullable<IMcpCategoryBatch['skipped']> = [];

  for (const [index, change] of batch.changes.entries()) {
    const isOldCategoryUsable =
      !change.fromCategoryId || usableIds.has(String(change.fromCategoryId));
    const reason = await restoreChange(change, batch, isOldCategoryUsable, session);

    if (reason) {
      skipped.push({ index, reason });
    }
  }

  const undoneAt = new Date();

  await mcpCategoryBatchRepository.markUndone(batch, { undoneAt, skipped }, session);
  await mcpAuditService.recordCategoryBatch(
    'MCP_CATEGORIES_RESTORED',
    {
      batchId: batch._id,
      connectionId: batch.connectionId,
      userId: actorId,
      count: batch.changes.length - skipped.length,
    },
    session
  );

  return { ...batch, status: 'undone', undoneAt, skipped };
};

const restoreChange = async (
  change: IMcpCategoryChange,
  batch: IMcpCategoryBatch,
  isOldCategoryUsable: boolean,
  session: ClientSession
): Promise<UndoSkipReason | null> => {
  if (change.kind === 'series' && isOldCategoryUsable) {
    await restorePaymentsSavedSince(change, batch, session);
  }

  const problem = await findProblem(change, batch, session);

  if (problem) {
    return problem;
  }

  if (!isOldCategoryUsable) {
    return 'oldCategoryDeleted';
  }

  const repository = change.kind === 'series' ? recurringTemplateRepository : transactionRepository;

  await repository.changeExpenseCategory(
    toRestoration(change, change.targetId),
    batch.workspaceId.toString(),
    session
  );

  return null;
};

const toRestoration = (change: IMcpCategoryChange, id: Types.ObjectId) => ({
  id,
  from: change.toCategoryId,
  to: change.fromCategoryId,
});

// Only the category decides: a new note or amount since the change doesn't stand in the way.
const findProblem = async (
  change: IMcpCategoryChange,
  batch: IMcpCategoryBatch,
  session: ClientSession
): Promise<UndoSkipReason | null> => {
  const workspaceId = batch.workspaceId.toString();
  const isRebuilt = await wasRebuilt(change, batch, session);

  if (change.kind === 'series' && isRebuilt) {
    return 'rebuilt';
  }

  const [record] =
    change.kind === 'series'
      ? await recurringTemplateRepository.findByIds([change.targetId], workspaceId, session)
      : await transactionRepository.findByIds([String(change.targetId)], workspaceId, session);

  if (!record) {
    return isRebuilt ? 'rebuilt' : 'deleted';
  }

  const isAsSaved =
    record.type === 'Expense' && String(record.category) === String(change.toCategoryId);

  return isAsSaved ? null : 'changedAgain';
};

// "This and all following" deletes the saved payments of a series and makes them again under a new
// one, so they exist but can no longer be recognized.
const wasRebuilt = async (
  { kind, targetId, templateId, occurrenceMonth }: IMcpCategoryChange,
  { workspaceId, savedAt }: IMcpCategoryBatch,
  session: ClientSession
) => {
  const seriesId = kind === 'series' ? targetId : templateId;

  if (!seriesId || !savedAt) {
    return false;
  }

  const [series] = await recurringTemplateRepository.findByIds(
    [seriesId],
    workspaceId.toString(),
    session
  );
  const continuation =
    series &&
    (await recurringTemplateRepository.findContinuation(
      series,
      savedAt,
      workspaceId.toString(),
      session
    ));

  return (
    !!continuation &&
    (!occurrenceMonth || occurrenceMonth >= continuation.startDate.toISOString().slice(0, 7))
  );
};

// Payments the series saved in the meantime took its new category, so they go back with it, unless
// someone gave them another one since.
const restorePaymentsSavedSince = async (
  change: IMcpCategoryChange,
  { workspaceId, savedAt }: IMcpCategoryBatch,
  session: ClientSession
) => {
  const payments = await transactionRepository.findSeriesPaymentsSavedAfter(
    change.targetId,
    change.toCategoryId,
    savedAt!,
    workspaceId.toString(),
    session
  );

  for (const { _id } of payments) {
    await transactionRepository.changeExpenseCategory(
      toRestoration(change, _id),
      workspaceId.toString(),
      session
    );
  }
};
