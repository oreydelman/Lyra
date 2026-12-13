import { Types } from 'mongoose';
import { Readable } from 'stream';

export const storedFiles = new Map<string, Buffer>();

export const putFile = async (fileId: Types.ObjectId, buffer: Buffer) => {
  storedFiles.set(fileId.toString(), buffer);
};

export const openDownloadStream = async (fileId: Types.ObjectId) =>
  Readable.from([storedFiles.get(fileId.toString())]);

export const deleteFile = async (fileId: Types.ObjectId) => {
  storedFiles.delete(fileId.toString());
};
