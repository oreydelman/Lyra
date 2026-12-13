import mongoose, { Types } from 'mongoose';
import { Readable } from 'stream';

const BUCKET_NAME = 'attachments';

export interface AttachmentFileMetadata {
  workspaceId: string;
  transactionId: string;
}

const getBucket = () => {
  const db = mongoose.connection.db;

  if (!db) {
    throw new Error('Database connection is not ready');
  }

  return new mongoose.mongo.GridFSBucket(db, { bucketName: BUCKET_NAME });
};

export const putFile = (
  fileId: Types.ObjectId,
  buffer: Buffer,
  filename: string,
  metadata: AttachmentFileMetadata
): Promise<void> =>
  new Promise((resolve, reject) => {
    const stream = getBucket().openUploadStreamWithId(fileId, filename, { metadata });

    stream.once('error', reject);
    stream.once('finish', () => resolve());
    Readable.from(buffer).pipe(stream);
  });

export const openDownloadStream = (fileId: Types.ObjectId) =>
  getBucket().openDownloadStream(fileId);

// A missing file is already the desired end state, so it is not an error.
export const deleteFile = async (fileId: Types.ObjectId) => {
  try {
    await getBucket().delete(fileId);
  } catch (err) {
    if (err instanceof Error && err.message.includes('FileNotFound')) {
      return;
    }

    throw err;
  }
};

export const findFileIds = async (filter: object = {}): Promise<Types.ObjectId[]> => {
  const files = await getBucket().find(filter, { projection: { _id: 1 } }).toArray();

  return files.map(file => file._id as Types.ObjectId);
};
