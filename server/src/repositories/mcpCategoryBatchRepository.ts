import { ClientSession, Types } from 'mongoose';

import McpCategoryBatch, { IMcpCategoryBatch } from '../models/McpCategoryBatch';

export const insertPreview = (
  data: Pick<
    IMcpCategoryBatch,
    'workspaceId' | 'userId' | 'connectionId' | 'appName' | 'changes' | 'expiresAt'
  >
): Promise<IMcpCategoryBatch> =>
  new McpCategoryBatch({ ...data, status: 'previewed' })
    .save()
    .then(doc => doc.toObject() as IMcpCategoryBatch);

export const findOne = (
  id: Types.ObjectId,
  { workspaceId, userId }: { workspaceId: string; userId?: string },
  session: ClientSession
): Promise<IMcpCategoryBatch | null> =>
  McpCategoryBatch.findOne({
    _id: id,
    workspaceId: new Types.ObjectId(workspaceId),
    ...(userId && { userId: new Types.ObjectId(userId) }),
    expiresAt: { $gt: new Date() },
  })
    .session(session)
    .lean<IMcpCategoryBatch>()
    .exec();

const setStatus = (
  { _id, workspaceId, status }: IMcpCategoryBatch,
  changes: Partial<IMcpCategoryBatch>,
  session: ClientSession
) => McpCategoryBatch.updateOne({ _id, workspaceId, status }, { $set: changes }).session(session);

export const markSaved = (
  batch: IMcpCategoryBatch,
  { savedAt, expiresAt }: { savedAt: Date; expiresAt: Date },
  session: ClientSession
) => setStatus(batch, { status: 'saved', savedAt, expiresAt }, session);

export const markUndone = (
  batch: IMcpCategoryBatch,
  { undoneAt, skipped }: Required<Pick<IMcpCategoryBatch, 'undoneAt' | 'skipped'>>,
  session: ClientSession
) => setStatus(batch, { status: 'undone', undoneAt, skipped }, session);

export const findSaved = (
  workspaceId: string,
  { skip, limit }: { skip: number; limit: number }
): Promise<IMcpCategoryBatch[]> =>
  McpCategoryBatch.find({
    workspaceId: new Types.ObjectId(workspaceId),
    status: { $in: ['saved', 'undone'] },
  })
    .sort({ savedAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .lean<IMcpCategoryBatch[]>()
    .exec();

export const countOpenPreviews = (connectionId: Types.ObjectId) =>
  McpCategoryBatch.countDocuments({
    connectionId,
    status: 'previewed',
    expiresAt: { $gt: new Date() },
  }).exec();

export const countChangesSince = async (
  connectionId: Types.ObjectId,
  since: Date,
  session?: ClientSession
): Promise<number> => {
  const [row] = await McpCategoryBatch.aggregate<{ total: number }>([
    { $match: { connectionId, status: { $in: ['saved', 'undone'] }, savedAt: { $gte: since } } },
    { $group: { _id: null, total: { $sum: { $size: '$changes' } } } },
  ]).session(session ?? null);

  return row?.total ?? 0;
};

export const deleteMany = (filter: object, session?: ClientSession) =>
  McpCategoryBatch.deleteMany(filter).session(session ?? null);

export const anonymizeByUser = (userId: string, session?: ClientSession) =>
  McpCategoryBatch.updateMany(
    { userId: new Types.ObjectId(userId) },
    { $set: { userId: null } }
  ).session(session ?? null);
