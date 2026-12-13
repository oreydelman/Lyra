import { Types } from 'mongoose';

import { getR2Config } from '../config/r2';
import AttachmentFile from '../models/AttachmentFile';
import * as gridFsStore from './attachmentStores/gridFsStore';
import * as r2Store from './attachmentStores/r2Store';

export const uploadFile = async (
  buffer: Buffer,
  filename: string,
  metadata: gridFsStore.AttachmentFileMetadata
): Promise<Types.ObjectId> => {
  const fileId = new Types.ObjectId();

  if (!getR2Config()) {
    await gridFsStore.putFile(fileId, buffer, filename, metadata);

    return fileId;
  }

  await r2Store.putFile(fileId, buffer);
  await AttachmentFile.create({ _id: fileId, workspaceId: metadata.workspaceId });

  return fileId;
};

const isInR2 = async (fileId: Types.ObjectId) => !!(await AttachmentFile.exists({ _id: fileId }));

export const openDownloadStream = async (fileId: Types.ObjectId): Promise<NodeJS.ReadableStream> => {
  if (await isInR2(fileId)) {
    return r2Store.openDownloadStream(fileId);
  }

  return gridFsStore.openDownloadStream(fileId);
};

export const deleteFile = async (fileId: Types.ObjectId) => {
  if (await isInR2(fileId)) {
    await r2Store.deleteFile(fileId);
    await AttachmentFile.deleteOne({ _id: fileId });
  }

  await gridFsStore.deleteFile(fileId);
};

export const findFileIdsByWorkspace = async (workspaceId: string): Promise<Types.ObjectId[]> => {
  const [inR2, inGridFs] = await Promise.all([
    AttachmentFile.distinct('_id', { workspaceId }),
    gridFsStore.findFileIds({ 'metadata.workspaceId': workspaceId }),
  ]);

  return uniqueIds([...(inR2 as Types.ObjectId[]), ...inGridFs]);
};

const uniqueIds = (ids: Types.ObjectId[]) => [
  ...new Map(ids.map(id => [id.toString(), id])).values(),
];
