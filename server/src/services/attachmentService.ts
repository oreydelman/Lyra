import {
  ATTACHMENT_MAX_PER_TRANSACTION,
  ATTACHMENT_MAX_SIZE_BYTES,
  AttachmentDto,
  AttachmentMimeType,
  PREMIUM_STORAGE_LIMIT_BYTES,
  StorageUsageDto,
} from '@lyra/shared';
import { isValidObjectId, Types } from 'mongoose';

import { ApiError } from '../errors/ApiError';
import { ITransactionAttachment } from '../models/Transaction';
import * as attachmentRepository from '../repositories/attachmentRepository';
import * as transactionRepository from '../repositories/transactionRepository';
import * as analyticsService from './analyticsService';

const MAX_FILENAME_LENGTH = 120;

const ALLOWED_TYPES_MESSAGE = 'Only PDF, JPEG, PNG and WebP files up to 10MB are allowed.';

export interface UploadAttachmentInput {
  transactionId: string;
  workspaceId: string;
  userId: string;
  buffer: Buffer;
  name: string;
}

export interface AttachmentDownload {
  attachment: AttachmentDto;
  stream: NodeJS.ReadableStream;
}

const startsWith = (buffer: Buffer, signature: number[], offset = 0) =>
  signature.every((byte, index) => buffer[offset + index] === byte);

// The browser-supplied mime type is user input, so the type is decided from the file's own bytes.
const detectMimeType = (buffer: Buffer): AttachmentMimeType | null => {
  if (startsWith(buffer, [0x25, 0x50, 0x44, 0x46])) {
    return 'application/pdf';
  }

  if (startsWith(buffer, [0xff, 0xd8, 0xff])) {
    return 'image/jpeg';
  }

  if (startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return 'image/png';
  }

  if (startsWith(buffer, [0x52, 0x49, 0x46, 0x46]) && startsWith(buffer, [0x57, 0x45, 0x42, 0x50], 8)) {
    return 'image/webp';
  }

  return null;
};

const sanitizeFilename = (name: string) => {
  // eslint-disable-next-line no-control-regex
  const cleaned = name.replace(/[\u0000-\u001f\u007f/\\]/g, '').trim();

  return (cleaned || 'file').slice(0, MAX_FILENAME_LENGTH);
};

const toDto = (attachment: ITransactionAttachment): AttachmentDto => ({
  fileId: attachment.fileId.toString(),
  name: attachment.name,
  mime: attachment.mime,
  size: attachment.size,
  uploadedAt: attachment.uploadedAt.toISOString(),
});

const assertValidIds = (...ids: string[]) => {
  if (ids.some(id => !isValidObjectId(id))) {
    throw ApiError.badRequest('Invalid id');
  }
};

const findAttachmentsOrThrow = async (transactionId: string, workspaceId: string) => {
  const transaction = await transactionRepository.findAttachments(transactionId, workspaceId);

  if (!transaction) {
    throw ApiError.notFound('Transaction not found');
  }

  return transaction.attachments ?? [];
};

export const getStorageUsage = async (userId: string): Promise<StorageUsageDto> => ({
  usedBytes: await transactionRepository.sumAttachmentBytesByUploader(userId),
  limitBytes: PREMIUM_STORAGE_LIMIT_BYTES,
});

const assertStorageRoom = async (userId: string, incomingBytes: number) => {
  const { usedBytes, limitBytes } = await getStorageUsage(userId);

  if (usedBytes + incomingBytes > limitBytes) {
    throw ApiError.payloadTooLarge('Storage is full. Remove files to add new ones.');
  }
};

export const uploadAttachment = async (input: UploadAttachmentInput): Promise<AttachmentDto> => {
  const { transactionId, workspaceId, userId, buffer } = input;
  assertValidIds(transactionId);

  const existing = await findAttachmentsOrThrow(transactionId, workspaceId);

  if (existing.length >= ATTACHMENT_MAX_PER_TRANSACTION) {
    throw ApiError.badRequest(
      `A transaction can hold up to ${ATTACHMENT_MAX_PER_TRANSACTION} files.`
    );
  }

  if (buffer.length === 0 || buffer.length > ATTACHMENT_MAX_SIZE_BYTES) {
    throw ApiError.badRequest(ALLOWED_TYPES_MESSAGE);
  }

  const mime = detectMimeType(buffer);

  if (!mime) {
    throw ApiError.badRequest(ALLOWED_TYPES_MESSAGE);
  }

  await assertStorageRoom(userId, buffer.length);

  const name = sanitizeFilename(input.name);
  const fileId = await attachmentRepository.uploadFile(buffer, name, {
    workspaceId,
    transactionId,
  });

  const attachment: ITransactionAttachment = {
    fileId,
    name,
    mime,
    size: buffer.length,
    uploadedAt: new Date(),
    uploadedBy: new Types.ObjectId(userId),
  };

  const attached = await transactionRepository.pushAttachment(
    transactionId,
    workspaceId,
    attachment
  );

  if (!attached) {
    await attachmentRepository.deleteFile(fileId);
    throw ApiError.badRequest(
      `A transaction can hold up to ${ATTACHMENT_MAX_PER_TRANSACTION} files.`
    );
  }

  void analyticsService
    .track(userId, 'attachment_uploaded')
    .catch(err => console.error('Failed to track attachment_uploaded:', err));

  return toDto(attachment);
};

export const openAttachment = async (
  transactionId: string,
  fileId: string,
  workspaceId: string
): Promise<AttachmentDownload> => {
  assertValidIds(transactionId, fileId);

  const attachments = await findAttachmentsOrThrow(transactionId, workspaceId);
  const attachment = attachments.find(item => item.fileId.toString() === fileId);

  if (!attachment) {
    throw ApiError.notFound('Attachment not found');
  }

  return {
    attachment: toDto(attachment),
    stream: await attachmentRepository.openDownloadStream(attachment.fileId),
  };
};

export const removeAttachment = async (
  transactionId: string,
  fileId: string,
  workspaceId: string
) => {
  assertValidIds(transactionId, fileId);

  const attachments = await findAttachmentsOrThrow(transactionId, workspaceId);
  const attachment = attachments.find(item => item.fileId.toString() === fileId);

  if (!attachment) {
    throw ApiError.notFound('Attachment not found');
  }

  await transactionRepository.pullAttachment(transactionId, workspaceId, attachment.fileId);
  await attachmentRepository.deleteFile(attachment.fileId);
};

export const collectFileIdsForTransactions = (filter: object) =>
  transactionRepository.findAttachmentFileIds(filter);

// Runs after the transactions are gone, so a failure only leaves orphans for the sweep script.
export const deleteFiles = async (fileIds: Types.ObjectId[]) => {
  const results = await Promise.allSettled(fileIds.map(id => attachmentRepository.deleteFile(id)));

  results.forEach(result => {
    if (result.status === 'rejected') {
      console.error('Failed to delete attachment file:', result.reason);
    }
  });
};

export const deleteFilesForWorkspace = async (workspaceId: string) => {
  const fileIds = await attachmentRepository.findFileIdsByWorkspace(workspaceId);
  await deleteFiles(fileIds);
};
