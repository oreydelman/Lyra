import mongoose, { Types } from 'mongoose';

import { MCP_CONFIG } from '../../../src/config/mcp';
import McpConnection from '../../../src/models/McpConnection';
import RecurringTemplate from '../../../src/models/RecurringTemplate';
import Transaction from '../../../src/models/Transaction';
import { createOAuthConnection } from '../../../src/services/mcp/mcpConnectionService';
import { issueOAuthTokens } from '../../../src/services/mcp/mcpTokenService';
import { World } from './factories';
import { callTool } from './mcp';

const { readScope, detailsScope, categoriesScope } = MCP_CONFIG;

export const connectApp = async (
  person: { id: string; workspaceId: string },
  { canEdit = true, name = 'Claude' }: { canEdit?: boolean; name?: string } = {}
) => {
  const connection = await createOAuthConnection({
    userId: person.id,
    workspaceId: new Types.ObjectId(person.workspaceId),
    clientId: new Types.ObjectId().toString(),
    clientName: name,
    scopes: [readScope, detailsScope, ...(canEdit ? [categoriesScope] : [])],
  });
  const { access_token: token } = await issueOAuthTokens(connection);

  return { token, connectionId: connection._id.toString() };
};

export interface Change {
  transactionId: string;
  category: string;
  includeFuturePayments?: boolean;
}

export const preview = (token: string, changes: Change[]) =>
  callTool(token, 'previewCategoryChanges', { changes });

export const save = (token: string, previewId: string) =>
  callTool(token, 'saveCategoryChanges', { previewId });

export const undo = (token: string, batchId: string) =>
  callTool(token, 'undoCategoryChanges', { batchId });

export const previewAndSave = async (token: string, changes: Change[]) => {
  const previewed = await preview(token, changes);

  if (previewed.isError) {
    throw new Error(previewed.content[0].text);
  }

  const saved = await save(token, previewed.structuredContent.previewId);

  if (saved.isError) {
    throw new Error(saved.content[0].text);
  }

  return saved.structuredContent.batchId as string;
};

export const categoryOf = async (transactionId: string) => {
  const row = await Transaction.findById(transactionId).lean();

  return row?.category ? String(row.category) : null;
};

export const seriesCategoryOf = async (templateId: string) => {
  const template = await RecurringTemplate.findById(templateId).lean();

  return template?.category ? String(template.category) : null;
};

export const seedExpense = async (
  world: World,
  fields: Record<string, unknown> = {},
  categoryId: string | undefined = world.expenseCategoryId
) => {
  const row = await Transaction.create({
    name: 'Coffee',
    type: 'Expense',
    amount: 1500,
    date: new Date('2026-12-05'),
    account: new Types.ObjectId(world.accountId),
    paymentMethod: new Types.ObjectId(world.bankId),
    category: categoryId ? new Types.ObjectId(categoryId) : undefined,
    userId: new Types.ObjectId(world.id),
    workspaceId: new Types.ObjectId(world.workspaceId),
    ...fields,
  });

  return row._id.toString();
};

export const seedSeries = async (world: World, fields: Record<string, unknown> = {}) => {
  const template = await RecurringTemplate.create({
    name: 'Netflix',
    type: 'Expense',
    amount: 5000,
    frequency: 'Monthly',
    dayOfMonth: 5,
    startDate: monthsFromNow(-2),
    lastGeneratedDate: monthsFromNow(0),
    account: new Types.ObjectId(world.accountId),
    paymentMethod: new Types.ObjectId(world.bankId),
    category: new Types.ObjectId(world.expenseCategoryId),
    userId: new Types.ObjectId(world.id),
    workspaceId: new Types.ObjectId(world.workspaceId),
    isActive: true,
    ...fields,
  });

  return template._id.toString();
};

// The 5th of a month counted from the current one, in the clock Lyra uses.
export const monthsFromNow = (offset: number) => {
  const now = new Date(Date.now() + 3 * 60 * 60 * 1000);

  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 5));
};

export const projectedId = (templateId: string, offset: number) => {
  const date = monthsFromNow(offset);

  return `virtual-${templateId}-${date.getUTCFullYear()}-${date.getUTCMonth()}`;
};

export const seedSeriesPayment = (
  world: World,
  templateId: string,
  offset: number,
  fields: Record<string, unknown> = {}
) =>
  seedExpense(world, {
    name: 'Netflix',
    templateId: new Types.ObjectId(templateId),
    date: monthsFromNow(offset),
    occurrenceMonth: monthsFromNow(offset).toISOString().slice(0, 7),
    ...fields,
  });

export const setEditing = (connectionId: string, isOn: boolean) =>
  McpConnection.updateOne(
    { _id: connectionId },
    isOn ? { $addToSet: { scopes: categoriesScope } } : { $pull: { scopes: categoriesScope } }
  );

// Everything in the database, so a test can say that nothing else moved.
export const readDatabase = async () => {
  const collections = await mongoose.connection.db!.listCollections().toArray();
  const entries = await Promise.all(
    collections.map(async ({ name }) => {
      const documents = await mongoose.connection.db!.collection(name).find().toArray();

      return documents.map(
        document => [`${name}/${document._id}`, JSON.stringify(document)] as const
      );
    })
  );

  return new Map(entries.flat());
};

// Notes about the use of a connection, which are written before the lock closes.
const USAGE_NOTES = ['mcp_connections/', 'mcp_audit_events/'];

export const changedRecords = (before: Map<string, string>, after: Map<string, string>) =>
  [...new Set([...before.keys(), ...after.keys()])]
    .filter(key => before.get(key) !== after.get(key))
    .filter(key => !USAGE_NOTES.some(prefix => key.startsWith(prefix)));

export const changedFields = (before: string | undefined, after: string | undefined) => {
  const old = JSON.parse(before ?? '{}');
  const current = JSON.parse(after ?? '{}');

  return [...new Set([...Object.keys(old), ...Object.keys(current)])]
    .filter(field => JSON.stringify(old[field]) !== JSON.stringify(current[field]))
    .sort();
};
