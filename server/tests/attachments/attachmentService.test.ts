import { PREMIUM_STORAGE_LIMIT_BYTES } from '@lyra/shared';
import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as attachmentRepository from '../../src/repositories/attachmentRepository';
import * as transactionRepository from '../../src/repositories/transactionRepository';
import * as attachmentService from '../../src/services/attachmentService';

vi.mock('../../src/repositories/attachmentRepository', () => ({
  uploadFile: vi.fn(),
  deleteFile: vi.fn(),
  openDownloadStream: vi.fn(),
  findFileIdsByWorkspace: vi.fn(),
}));
vi.mock('../../src/repositories/transactionRepository', () => ({
  findAttachments: vi.fn(),
  pushAttachment: vi.fn(),
  pullAttachment: vi.fn(),
  findAttachmentFileIds: vi.fn(),
  sumAttachmentBytesByUploader: vi.fn(async () => 0),
}));
vi.mock('../../src/services/analyticsService', () => ({ track: vi.fn(async () => undefined) }));

const USER_ID = new Types.ObjectId().toString();
const WORKSPACE_ID = new Types.ObjectId().toString();
const TRANSACTION_ID = new Types.ObjectId().toString();

const PDF_BYTES = Buffer.concat([Buffer.from('%PDF-1.7'), Buffer.alloc(64)]);
const JPEG_BYTES = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]);
const EXE_BYTES = Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0, 0, 0, 0]);

const findAttachments = vi.mocked(transactionRepository.findAttachments);
const pushAttachment = vi.mocked(transactionRepository.pushAttachment);
const sumUsedBytes = vi.mocked(transactionRepository.sumAttachmentBytesByUploader);
const uploadFile = vi.mocked(attachmentRepository.uploadFile);
const deleteFile = vi.mocked(attachmentRepository.deleteFile);

const storedAttachment = () => ({
  fileId: new Types.ObjectId(),
  name: 'a.pdf',
  mime: 'application/pdf' as const,
  size: 10,
  uploadedAt: new Date(),
  uploadedBy: new Types.ObjectId(USER_ID),
});

const upload = (buffer: Buffer, name = 'receipt.pdf') =>
  attachmentService.uploadAttachment({
    transactionId: TRANSACTION_ID,
    workspaceId: WORKSPACE_ID,
    userId: USER_ID,
    buffer,
    name,
  });

describe('attachmentService.uploadAttachment', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    findAttachments.mockResolvedValue({ attachments: [] });
    pushAttachment.mockResolvedValue(true);
    uploadFile.mockResolvedValue(new Types.ObjectId());
    sumUsedBytes.mockResolvedValue(0);
  });

  it('refuses a file that would pass the storage limit, without storing it', async () => {
    sumUsedBytes.mockResolvedValue(PREMIUM_STORAGE_LIMIT_BYTES - 1);

    await expect(
      attachmentService.uploadAttachment({
        transactionId: TRANSACTION_ID,
        workspaceId: WORKSPACE_ID,
        userId: USER_ID,
        buffer: Buffer.from('%PDF-1.7'),
        name: 'full.pdf',
      })
    ).rejects.toMatchObject({ statusCode: 413 });
    expect(uploadFile).not.toHaveBeenCalled();
  });

  it('stores a PDF and detects its type from the bytes', async () => {
    const result = await upload(PDF_BYTES);

    expect(result.mime).toBe('application/pdf');
    expect(result.name).toBe('receipt.pdf');
    expect(pushAttachment).toHaveBeenCalledOnce();
  });

  it('detects a JPEG even when the name claims otherwise', async () => {
    const result = await upload(JPEG_BYTES, 'photo.pdf');

    expect(result.mime).toBe('image/jpeg');
  });

  it('rejects a file whose bytes are not an allowed type', async () => {
    await expect(upload(EXE_BYTES, 'receipt.pdf')).rejects.toMatchObject({ statusCode: 400 });
    expect(uploadFile).not.toHaveBeenCalled();
  });

  it('rejects when the transaction already holds the maximum', async () => {
    findAttachments.mockResolvedValue({ attachments: Array.from({ length: 5 }, storedAttachment) });

    await expect(upload(PDF_BYTES)).rejects.toMatchObject({ statusCode: 400 });
    expect(uploadFile).not.toHaveBeenCalled();
  });

  it('removes the stored file when a concurrent upload took the last slot', async () => {
    pushAttachment.mockResolvedValue(false);

    await expect(upload(PDF_BYTES)).rejects.toMatchObject({ statusCode: 400 });
    expect(deleteFile).toHaveBeenCalledOnce();
  });

  it('returns 404 for a transaction outside the workspace', async () => {
    findAttachments.mockResolvedValue(null);

    await expect(upload(PDF_BYTES)).rejects.toMatchObject({ statusCode: 404 });
  });

  it('strips path separators from the file name', async () => {
    const result = await upload(PDF_BYTES, '../../etc/passwd.pdf');

    expect(result.name).not.toContain('/');
  });
});

describe('attachmentService.removeAttachment', () => {
  it('returns 404 for a file that is not attached to the transaction', async () => {
    findAttachments.mockResolvedValue({ attachments: [storedAttachment()] });

    await expect(
      attachmentService.removeAttachment(
        TRANSACTION_ID,
        new Types.ObjectId().toString(),
        WORKSPACE_ID
      )
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});
