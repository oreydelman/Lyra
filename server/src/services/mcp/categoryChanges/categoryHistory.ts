import { IMcpCategoryBatch, UndoSkipReason } from '../../../models/McpCategoryBatch';
import * as mcpCategoryBatchRepository from '../../../repositories/mcpCategoryBatchRepository';
import { ANONYMOUS_SENTINEL, resolveCreatorNamesForWorkspace } from '../../attributionService';

const PAGE_SIZE = 5;

export interface CategoryBatchView {
  id: string;
  appName: string;
  userName: string;
  savedAt: Date;
  undoneAt: Date | null;
  changes: {
    name: string;
    date: Date | null;
    isFuturePayments: boolean;
    from: string | null;
    to: string;
    skipReason: UndoSkipReason | null;
  }[];
}

export const listCategoryBatches = async (workspaceId: string, skip: number) => {
  const found = await mcpCategoryBatchRepository.findSaved(workspaceId, {
    skip,
    limit: PAGE_SIZE + 1,
  });

  return {
    batches: await presentBatches(found.slice(0, PAGE_SIZE), workspaceId),
    hasMore: found.length > PAGE_SIZE,
  };
};

export const presentBatches = async (
  batches: IMcpCategoryBatch[],
  workspaceId: string
): Promise<CategoryBatchView[]> => {
  const names = await resolveCreatorNamesForWorkspace(
    batches.flatMap(({ userId }) => (userId ? [userId] : [])),
    workspaceId
  );

  return batches.map(batch => ({
    id: batch._id.toString(),
    appName: batch.appName,
    userName: names.get(String(batch.userId)) ?? ANONYMOUS_SENTINEL,
    savedAt: batch.savedAt!,
    undoneAt: batch.undoneAt ?? null,
    changes: batch.changes.map((change, index) => ({
      name: change.name,
      date: change.date ?? null,
      isFuturePayments: change.kind === 'series',
      from: change.fromCategoryName,
      to: change.toCategoryName,
      skipReason: batch.skipped?.find(skip => skip.index === index)?.reason ?? null,
    })),
  }));
};
