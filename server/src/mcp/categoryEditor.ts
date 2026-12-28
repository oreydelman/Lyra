import { requireEditingPermission } from '../services/mcp/categoryChanges/editingPermission';
import type { ChangeRequest } from '../services/mcp/categoryChanges/planChanges';
import {
  assertCanPreview,
  planCategoryChanges,
  storePreview,
} from '../services/mcp/categoryChanges/previewCategoryChanges';
import { saveCategoryChanges } from '../services/mcp/categoryChanges/saveCategoryChanges';
import { undoThroughAssistant } from '../services/mcp/categoryChanges/undoCategoryChanges';
import { runWithPermit } from './readOnlyGuard';
import type { McpToolContext } from './tools/toolKit';
import { permitCategoryChanges, permitPreview } from './writePermits';

// The only door from MCP tools to anything that writes. Each step checks the user's switch on this
// very request before it opens the lock, and opens it for that one kind of write.

export const previewChanges = async (requests: ChangeRequest[], context: McpToolContext) => {
  const connection = await requireEditingPermission(context);
  const plan = await planCategoryChanges(requests, context.workspaceId);

  if (plan.changes.length === 0) {
    return { plan, preview: null };
  }

  await assertCanPreview(connection._id, plan.changes.length);

  const preview = await runWithPermit(permitPreview(context.workspaceId), () =>
    storePreview(plan, connection)
  );

  return { plan, preview };
};

export const savePreview = async (previewId: string, context: McpToolContext) => {
  await requireEditingPermission(context);

  return runWithPermit(permitCategoryChanges(context.workspaceId), () =>
    saveCategoryChanges(previewId, context)
  );
};

export const undoBatch = async (batchId: string, context: McpToolContext) => {
  await requireEditingPermission(context);

  return runWithPermit(permitCategoryChanges(context.workspaceId), () =>
    undoThroughAssistant(batchId, context)
  );
};
