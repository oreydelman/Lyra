import { Types } from 'mongoose';

import { MCP_CONFIG } from '../../../config/mcp';
import { ApiError } from '../../../errors/ApiError';
import { IMcpCategoryBatch } from '../../../models/McpCategoryBatch';
import { IMcpConnection } from '../../../models/McpConnection';
import * as categoryRepository from '../../../repositories/categoryRepository';
import * as mcpCategoryBatchRepository from '../../../repositories/mcpCategoryBatchRepository';
import * as recurringTemplateRepository from '../../../repositories/recurringTemplateRepository';
import * as transactionRepository from '../../../repositories/transactionRepository';
import type { IRecurringTemplatePopulated } from '../../../types/RecurringTemplate';
import { isObjectId, toObjectIdOrNull } from '../../../utils/objectId';
import { buildVirtualTransactions } from '../../transactions/buildVirtualTransactions';
import { listCategoryEntries } from './categoryDirectory';
import { assertWithinDailyLimit } from './dailyLimit';
import { ChangePlan, ChangeRequest, parseProjectedId, planChanges } from './planChanges';

const LYRA_CLOCK_OFFSET_MS = 3 * 60 * 60 * 1000;

// Only reads. Throws when anything in the list can't be done, so a batch is whole or not at all.
export const planCategoryChanges = async (
  requests: ChangeRequest[],
  workspaceId: string
): Promise<ChangePlan> => {
  const plan = planChanges(requests, await loadSources(requests, workspaceId));

  if (plan.problems.length > 0) {
    throw ApiError.badRequest(
      `Nothing was previewed or changed. Fix these and send the whole list again:\n${plan.problems.map(problem => `- ${problem}`).join('\n')}`
    );
  }

  return plan;
};

const loadSources = async (requests: ChangeRequest[], workspaceId: string) => {
  const projected = requests.flatMap(({ transactionId }) => {
    const parsed = parseProjectedId(transactionId);

    return parsed ? [{ id: transactionId, ...parsed }] : [];
  });
  const [categories, transactions] = await Promise.all([
    categoryRepository.findMany(workspaceId),
    transactionRepository.findByIds(
      requests.map(request => request.transactionId).filter(isObjectId),
      workspaceId
    ),
  ]);
  const templateIds = [
    ...projected.map(({ templateId }) => toObjectIdOrNull(templateId)!),
    ...transactions.flatMap(({ templateId }) => (templateId ? [templateId] : [])),
  ];
  const templates = await recurringTemplateRepository.findByIds(templateIds, workspaceId);
  const templatesById = new Map(templates.map(template => [String(template._id), template]));
  const upcoming = await Promise.all(
    projected.map(async occurrence => {
      const template = templatesById.get(occurrence.templateId);

      return template && (await isStillToCome(template, occurrence, workspaceId))
        ? [occurrence.id]
        : [];
    })
  );

  return {
    categories: listCategoryEntries(categories),
    transactions: new Map(transactions.map(row => [String(row._id), row])),
    templates: templatesById,
    upcomingIds: new Set(upcoming.flat()),
    today: new Date(Date.now() + LYRA_CLOCK_OFFSET_MS),
  };
};

const isStillToCome = async (
  template: Awaited<ReturnType<typeof recurringTemplateRepository.findByIds>>[number],
  { id, year, month }: { id: string; year: number; month: number },
  workspaceId: string
) => {
  const from = new Date(Date.UTC(year, month, 1));
  const to = new Date(Date.UTC(year, month + 1, 1));
  // The builder reads only the schedule here, so the references may stay unpopulated.
  const schedule = template as unknown as IRecurringTemplatePopulated;
  const isProjected =
    template.isActive && buildVirtualTransactions([schedule], [], from, to).some(row => row._id === id);

  return (
    isProjected &&
    !(await transactionRepository.findOneByTemplateAndMonth(
      String(template._id),
      workspaceId,
      year,
      month
    ))
  );
};

export const assertCanPreview = async (connectionId: Types.ObjectId, changeCount: number) => {
  await assertWithinDailyLimit(connectionId, changeCount);

  const openPreviews = await mcpCategoryBatchRepository.countOpenPreviews(connectionId);

  if (openPreviews >= MCP_CONFIG.maxOpenPreviews) {
    throw ApiError.tooManyRequests(
      'Too many previews in the last hour. Save one of them or try again later.'
    );
  }
};

export const storePreview = (
  { changes }: ChangePlan,
  connection: IMcpConnection
): Promise<IMcpCategoryBatch> =>
  mcpCategoryBatchRepository.insertPreview({
    workspaceId: connection.workspaceId,
    userId: connection.userId,
    connectionId: connection._id,
    appName: connection.name,
    changes: changes.map(({ transactionId: _id, amountCents: _amount, ...change }) => change),
    expiresAt: new Date(Date.now() + MCP_CONFIG.categoryPreviewTtlMs),
  });
