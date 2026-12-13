import { Types } from 'mongoose';

import AttachmentFile from '../models/AttachmentFile';
import * as r2Store from './r2Store';

export const uploadFile = async (buffer: Buffer, workspaceId: string): Promise<Types.ObjectId> => {
  const fileId = new Types.ObjectId();

  await r2Store.putFile(fileId, buffer);
  await AttachmentFile.create({ _id: fileId, workspaceId });

  return fileId;
};

export const openDownloadStream = (fileId: Types.ObjectId): Promise<NodeJS.ReadableStream> =>
  r2Store.openDownloadStream(fileId);

export const deleteFile = async (fileId: Types.ObjectId) => {
  await r2Store.deleteFile(fileId);
  await AttachmentFile.deleteOne({ _id: fileId });
};

export const findFileIdsByWorkspace = (workspaceId: string): Promise<Types.ObjectId[]> =>
  AttachmentFile.distinct('_id', { workspaceId });
