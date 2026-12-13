import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { Types } from 'mongoose';
import { Readable } from 'stream';

import { requireR2Config } from '../../config/r2';

const toKey = (fileId: Types.ObjectId) => fileId.toString();

export const putFile = async (fileId: Types.ObjectId, buffer: Buffer) => {
  const { client, bucket } = requireR2Config();

  await client.send(new PutObjectCommand({ Bucket: bucket, Key: toKey(fileId), Body: buffer }));
};

export const openDownloadStream = async (fileId: Types.ObjectId): Promise<Readable> => {
  const { client, bucket } = requireR2Config();
  const object = await client.send(new GetObjectCommand({ Bucket: bucket, Key: toKey(fileId) }));

  return object.Body as Readable;
};

// S3 deletes succeed for missing keys, which is the end state we want anyway.
export const deleteFile = async (fileId: Types.ObjectId) => {
  const { client, bucket } = requireR2Config();

  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: toKey(fileId) }));
};
