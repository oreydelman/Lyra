import request from 'supertest';

import app from '../../../src/app';
import User from '../../../src/models/User';
import { bearer, signTestToken } from '../../helpers/tokens';
import { createWorld, seedTransaction, World } from './factories';
import { storedFiles } from './fakeR2Store';

export const MB = 1024 * 1024;

const padding = (bytes: number) => Buffer.alloc(bytes, 0x20);

export const pdfBytes = (totalSize = 128) =>
  Buffer.concat([Buffer.from('%PDF-1.7\n'), padding(totalSize - 9)]);

export const jpegBytes = () => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), padding(124)]);

export const pngBytes = () =>
  Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), padding(120)]);

export const webpBytes = () =>
  Buffer.concat([Buffer.from('RIFF'), Buffer.from([0x10, 0, 0, 0]), Buffer.from('WEBP'), padding(116)]);

export const windowsExecutableBytes = () => Buffer.concat([Buffer.from('MZ'), padding(126)]);

interface UploadOptions {
  filename?: string;
  contentType?: string;
  authorization?: string;
}

export const uploadAttachment = (
  userId: string,
  transactionId: string,
  content: Buffer,
  { filename = 'receipt.pdf', contentType = 'application/pdf', authorization }: UploadOptions = {}
) =>
  request(app)
    .post(`/api/transactions/${transactionId}/attachments`)
    .set('Authorization', authorization ?? bearer(signTestToken({ userId })))
    .field('name', filename)
    .attach('file', content, { filename, contentType });

export const downloadAttachment = (userId: string, transactionId: string, fileId: string) =>
  request(app)
    .get(`/api/transactions/${transactionId}/attachments/${fileId}`)
    .set('Authorization', bearer(signTestToken({ userId })));

export const deleteAttachment = (userId: string, transactionId: string, fileId: string) =>
  request(app)
    .delete(`/api/transactions/${transactionId}/attachments/${fileId}`)
    .set('Authorization', bearer(signTestToken({ userId })));

export const setPremium = (userId: string, isPremium: boolean) =>
  User.updateOne({ _id: userId }, { 'premium.isActive': isPremium });

export const countStoredFiles = () => storedFiles.size;

export const createTransactionFor = (world: World) =>
  seedTransaction({
    userId: world.id,
    workspaceId: world.workspaceId,
    type: 'Expense',
    amountCents: 1000,
    date: '2026-11-03',
    accountId: world.accountId,
    categoryId: world.expenseCategoryId,
  });

export const createPremiumWorld = async () => {
  const world = await createWorld();
  await setPremium(world.id, true);

  return world;
};
