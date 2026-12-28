import { z } from 'zod';

import * as categoryEditor from '../categoryEditor';
import { NO_CATEGORY } from './previewCategoryChanges';
import { defineTool, EDITING_ANNOTATIONS, toOptionalDay, UNTRUSTED_TEXT_NOTICE } from './toolKit';

export const saveCategoryChanges = defineTool({
  name: 'saveCategoryChanges',
  title: 'Change the category of expenses',
  description:
    'Saves exactly what previewCategoryChanges showed, all of it or nothing. Call it only after ' +
    'the user saw the preview and agreed. It changes the category and nothing else. If an expense ' +
    'was edited or deleted since the preview, nothing is saved and a new preview is needed. ' +
    'Returns a batchId for undoCategoryChanges. ' +
    UNTRUSTED_TEXT_NOTICE,
  inputSchema: {
    previewId: z.string().min(1).max(100).describe('From previewCategoryChanges. Valid for one hour.'),
  },
  requiresAppConnection: true,
  annotations: EDITING_ANNOTATIONS,
  run: async ({ previewId }, context) => {
    const { batch, isRepeat } = await categoryEditor.savePreview(previewId, context);

    return {
      batchId: batch._id.toString(),
      savedCount: batch.changes.length,
      changes: batch.changes.map(change => ({
        name: change.name,
        date: toOptionalDay(change.date),
        from: change.fromCategoryName ?? NO_CATEGORY,
        to: change.toCategoryName,
        appliesTo: change.kind === 'series' ? 'every payment not saved yet' : 'this payment',
      })),
      ...(isRepeat && {
        note:
          batch.status === 'undone'
            ? 'This was saved before and has been undone since. Nothing changed now.'
            : 'This was already saved before. Nothing changed now.',
      }),
      howToUndo:
        'undoCategoryChanges with this batchId, or in Lyra: Settings › Connect AI › Changes made through AI. Any member of the household can undo it there.',
    };
  },
});
