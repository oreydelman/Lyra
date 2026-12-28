import { z } from 'zod';

import { MCP_CONFIG } from '../../config/mcp';
import * as categoryEditor from '../categoryEditor';
import { defineTool, roundMoney, toOptionalDay, UNTRUSTED_TEXT_NOTICE } from './toolKit';

export const NO_CATEGORY = 'no category';

export const previewCategoryChanges = defineTool({
  name: 'previewCategoryChanges',
  title: 'Preview category changes',
  description:
    'First step of changing the category of expenses. Changes nothing: it checks the list and ' +
    'returns "from → to" for each expense, plus a previewId that saveCategoryChanges needs. Show ' +
    'the user the preview and wait for their yes before saving. If anything in the list is ' +
    'invalid, nothing is prepared and every problem is listed. A recurring expense changes only ' +
    'the one payment, unless includeFuturePayments is set. Works only for expenses, never for ' +
    'income, transfers or savings, and only if the user allowed category changes in Lyra. ' +
    UNTRUSTED_TEXT_NOTICE,
  inputSchema: {
    changes: z
      .array(
        z.object({
          transactionId: z.string().min(1).max(100).describe('The id from searchTransactions.'),
          category: z
            .string()
            .min(1)
            .max(100)
            .describe(
              'Id or exact full name from listCategories, like "Umbrella · Sub". Partial names are refused.'
            ),
          includeFuturePayments: z
            .boolean()
            .optional()
            .describe(
              'For a recurring expense: also change every payment of its series that is not saved yet. Payments already saved stay as they are; list each of them to change it. Only when the user asked for it.'
            ),
        })
      )
      .min(1)
      .max(MCP_CONFIG.maxChangesPerBatch)
      .describe(`1 to ${MCP_CONFIG.maxChangesPerBatch} expenses, each with its own category.`),
  },
  requiresAppConnection: true,
  run: async ({ changes }, context) => {
    const { plan, preview } = await categoryEditor.previewChanges(changes, context);
    const hasSeries = plan.changes.some(change => change.kind === 'series');

    return {
      previewId: preview?._id.toString() ?? null,
      validUntil: preview?.expiresAt.toISOString() ?? null,
      changeCount: plan.changes.length,
      changes: plan.changes.map(change => ({
        transactionId: change.transactionId,
        name: change.name,
        date: toOptionalDay(change.date),
        amount: roundMoney(change.amountCents / 100),
        from: change.fromCategoryName ?? NO_CATEGORY,
        to: change.toCategoryName,
        appliesTo: change.kind === 'series' ? 'every payment not saved yet' : 'this payment',
      })),
      alreadyInPlace: plan.alreadyInPlace.map(({ transactionId, name, category, isSeries }) => ({
        transactionId,
        name,
        category,
        appliesTo: isSeries ? 'every payment not saved yet' : 'this payment',
      })),
      ...(hasSeries && {
        futurePaymentsNote:
          'A series has one category for all its payments that are not saved yet, so they all change, also any before the one picked. Payments that are already saved keep their category.',
      }),
      nextStep: preview
        ? 'Nothing has changed yet. Show this to the user, and call saveCategoryChanges with the previewId only after they agree.'
        : 'Everything is already in place, so there is nothing to save.',
    };
  },
});
