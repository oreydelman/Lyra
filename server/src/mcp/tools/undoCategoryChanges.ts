import { z } from 'zod';

import type { UndoSkipReason } from '../../models/McpCategoryBatch';
import * as categoryEditor from '../categoryEditor';
import { NO_CATEGORY } from './previewCategoryChanges';
import { defineTool, EDITING_ANNOTATIONS, toOptionalDay, UNTRUSTED_TEXT_NOTICE } from './toolKit';

const SKIP_REASONS: Record<UndoSkipReason, string> = {
  changedAgain: 'its category was changed again since',
  deleted: 'it was deleted',
  rebuilt: 'the recurring payment was edited in Lyra and rebuilt since',
  oldCategoryDeleted: 'its old category was deleted',
};

export const undoCategoryChanges = defineTool({
  name: 'undoCategoryChanges',
  title: 'Undo a batch of category changes',
  description:
    'Puts back the old categories of one saved batch, by its batchId. Only batches made through ' +
    "this same user's AI in this household. Expenses that were deleted, or whose category was " +
    'changed again since, are left alone and listed. Call it only when the user asks for it. ' +
    UNTRUSTED_TEXT_NOTICE,
  inputSchema: {
    batchId: z.string().min(1).max(100).describe('From saveCategoryChanges.'),
  },
  requiresAppConnection: true,
  annotations: EDITING_ANNOTATIONS,
  run: async ({ batchId }, context) => {
    const { batch, isRepeat } = await categoryEditor.undoBatch(batchId, context);
    const skipped = batch.skipped ?? [];

    return {
      batchId: batch._id.toString(),
      restoredCount: batch.changes.length - skipped.length,
      restored: batch.changes
        .filter((_, index) => !skipped.some(skip => skip.index === index))
        .map(change => ({
          name: change.name,
          date: toOptionalDay(change.date),
          category: change.fromCategoryName ?? NO_CATEGORY,
        })),
      skipped: skipped.map(({ index, reason }) => ({
        name: batch.changes[index].name,
        date: toOptionalDay(batch.changes[index].date),
        reason: SKIP_REASONS[reason],
      })),
      ...(isRepeat && { note: 'This batch was already undone before. Nothing changed now.' }),
    };
  },
});
