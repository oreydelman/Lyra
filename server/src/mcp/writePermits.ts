import { Types } from 'mongoose';

import McpAuditEvent from '../models/McpAuditEvent';
import McpCategoryBatch from '../models/McpCategoryBatch';
import RecurringTemplate from '../models/RecurringTemplate';
import Transaction from '../models/Transaction';
import type { AttemptedWrite, WritePermit } from './readOnlyGuard';

// The last check before the database. It looks at the raw write and trusts nothing above it: not
// the tool, not the service and not the repository.

type Fields = Record<string, unknown>;

const BATCHES = McpCategoryBatch.collection.collectionName;
const AUDIT_EVENTS = McpAuditEvent.collection.collectionName;
const EXPENSE_COLLECTIONS = [
  Transaction.collection.collectionName,
  RecurringTemplate.collection.collectionName,
];
const BATCH_FIELDS = ['status', 'savedAt', 'undoneAt', 'expiresAt', 'skipped'];
const BATCH_EVENTS = ['MCP_CATEGORIES_CHANGED', 'MCP_CATEGORIES_RESTORED'];

export const permitPreview =
  (workspaceId: string): WritePermit =>
  ({ collection, method, args: [document] }) =>
    collection === BATCHES &&
    method === 'insertOne' &&
    isIn(workspaceId, document) &&
    (document as Fields).status === 'previewed';

export const permitCategoryChanges =
  (workspaceId: string): WritePermit =>
  write =>
    isCategoryChange(write, workspaceId) ||
    isBatchUpdate(write, workspaceId) ||
    isBatchEvent(write);

const isCategoryChange = (
  { collection, method, args: [filter, update, options] }: AttemptedWrite,
  workspaceId: string
) =>
  EXPENSE_COLLECTIONS.includes(collection) &&
  method === 'updateOne' &&
  isOneRecordIn(workspaceId, filter) &&
  (filter as Fields).type === 'Expense' &&
  isPlainUpdate(options) &&
  changesOnlyCategory(update);

const changesOnlyCategory = (update: unknown) => {
  if (!isFields(update) || !hasOnlyKeys(update, ['$set', '$unset', '$setOnInsert'])) {
    return false;
  }

  const { $set = {}, $unset = {}, $setOnInsert = {} } = update as Record<string, Fields>;
  const isCleared = 'category' in $unset;
  const isSet = $set.category instanceof Types.ObjectId;

  return (
    isCleared !== isSet &&
    hasOnlyKeys($set, isSet ? ['category', 'updatedAt'] : ['updatedAt']) &&
    hasOnlyKeys($unset, ['category']) &&
    // Mongoose always adds it, and without an upsert it never applies.
    hasOnlyKeys($setOnInsert, ['createdAt'])
  );
};

const isBatchUpdate = (
  { collection, method, args: [filter, update, options] }: AttemptedWrite,
  workspaceId: string
) =>
  collection === BATCHES &&
  method === 'updateOne' &&
  isOneRecordIn(workspaceId, filter) &&
  isPlainUpdate(options) &&
  isFields(update) &&
  hasOnlyKeys(update, ['$set', '$setOnInsert']) &&
  hasOnlyKeys((update.$set ?? {}) as Fields, BATCH_FIELDS) &&
  hasOnlyKeys((update.$setOnInsert ?? {}) as Fields, ['createdAt']);

const isBatchEvent = ({ collection, method, args: [document] }: AttemptedWrite) =>
  collection === AUDIT_EVENTS &&
  method === 'insertOne' &&
  BATCH_EVENTS.includes(String((document as Fields).type));

const isFields = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const hasOnlyKeys = (value: Fields, allowed: string[]) =>
  Object.keys(value).every(key => allowed.includes(key));

const isIn = (workspaceId: string, value: unknown) =>
  isFields(value) &&
  value.workspaceId instanceof Types.ObjectId &&
  value.workspaceId.toString() === workspaceId;

// A real id and not an operator such as $in, so one write can never reach more than one record.
const isOneRecordIn = (workspaceId: string, filter: unknown) =>
  isIn(workspaceId, filter) && (filter as Fields)._id instanceof Types.ObjectId;

const isPlainUpdate = (options: unknown) => !(options as { upsert?: boolean } | undefined)?.upsert;
