import { describe, expect, it } from 'vitest';

import Transaction from '../../../src/models/Transaction';
import User from '../../../src/models/User';
import { bearer, signTestToken, signUnsignedToken } from '../../helpers/tokens';
import {
  countStoredFiles,
  createPremiumWorld,
  createTransactionFor,
  deleteAttachment,
  downloadAttachment,
  pdfBytes,
  setPremium,
  uploadAttachment,
} from '../helpers/attachments';
import { createWorld } from '../helpers/factories';

const storedAttachmentCount = async (transactionId: string) =>
  (await Transaction.findById(transactionId).lean())?.attachments?.length ?? 0;

describe('who may upload', () => {
  it('lets a premium user upload', async () => {
    const world = await createPremiumWorld();
    const transactionId = await createTransactionFor(world);

    const res = await uploadAttachment(world.id, transactionId, pdfBytes());

    expect(res.status).toBe(201);
    expect(await storedAttachmentCount(transactionId)).toBe(1);
  });

  it('rejects a non-premium user who sends a perfectly valid request', async () => {
    const world = await createWorld();
    const transactionId = await createTransactionFor(world);
    const filesBefore = countStoredFiles();

    const res = await uploadAttachment(world.id, transactionId, pdfBytes());

    expect(res.status).toBe(403);
    expect(await storedAttachmentCount(transactionId)).toBe(0);
    expect(countStoredFiles()).toBe(filesBefore);
  });

  it('rejects a user whose premium flag is explicitly false', async () => {
    const world = await createWorld();
    await User.updateOne({ _id: world.id }, { 'premium.isActive': false });
    const transactionId = await createTransactionFor(world);

    const res = await uploadAttachment(world.id, transactionId, pdfBytes());

    expect(res.status).toBe(403);
  });

  it('does not treat an admin as premium', async () => {
    const world = await createWorld();
    await User.updateOne({ _id: world.id }, { role: 'admin' });
    const transactionId = await createTransactionFor(world);

    const res = await uploadAttachment(world.id, transactionId, pdfBytes());

    expect(res.status).toBe(403);
  });

  it('ignores a premium claim forged into the token, because the flag lives in the database', async () => {
    const world = await createWorld();
    const transactionId = await createTransactionFor(world);
    const forged = bearer(signTestToken({ userId: world.id, role: 'premium' }));

    const res = await uploadAttachment(world.id, transactionId, pdfBytes(), {
      authorization: forged,
    });

    expect(res.status).toBe(403);
  });

  it('rejects an unauthenticated upload', async () => {
    const world = await createPremiumWorld();
    const transactionId = await createTransactionFor(world);

    const res = await uploadAttachment(world.id, transactionId, pdfBytes(), {
      authorization: 'Bearer not-a-jwt',
    });

    expect(res.status).toBe(401);
    expect(await storedAttachmentCount(transactionId)).toBe(0);
  });

  it('rejects a token with the signature stripped', async () => {
    const world = await createPremiumWorld();
    const transactionId = await createTransactionFor(world);

    const res = await uploadAttachment(world.id, transactionId, pdfBytes(), {
      authorization: bearer(signUnsignedToken()),
    });

    expect(res.status).toBe(401);
  });

  it('blocks the very next upload once premium is revoked', async () => {
    const world = await createPremiumWorld();
    const transactionId = await createTransactionFor(world);

    expect((await uploadAttachment(world.id, transactionId, pdfBytes())).status).toBe(201);

    await setPremium(world.id, false);

    expect((await uploadAttachment(world.id, transactionId, pdfBytes())).status).toBe(403);
    expect(await storedAttachmentCount(transactionId)).toBe(1);
  });
});

describe('after premium is removed', () => {
  it('keeps existing files viewable, downloadable and removable', async () => {
    const world = await createPremiumWorld();
    const transactionId = await createTransactionFor(world);
    const uploaded = await uploadAttachment(world.id, transactionId, pdfBytes());
    const fileId = uploaded.body.data.fileId as string;

    await setPremium(world.id, false);

    const download = await downloadAttachment(world.id, transactionId, fileId);
    expect(download.status).toBe(200);
    expect(download.headers['content-type']).toContain('application/pdf');

    const removal = await deleteAttachment(world.id, transactionId, fileId);
    expect(removal.status).toBe(200);
    expect(await storedAttachmentCount(transactionId)).toBe(0);
  });
});

describe('workspace isolation', () => {
  it("rejects a premium user uploading to someone else's transaction", async () => {
    const owner = await createPremiumWorld();
    const intruder = await createPremiumWorld();
    const transactionId = await createTransactionFor(owner);

    const res = await uploadAttachment(intruder.id, transactionId, pdfBytes());

    expect(res.status).toBe(404);
    expect(await storedAttachmentCount(transactionId)).toBe(0);
  });

  it("does not let another user download or delete someone else's file", async () => {
    const owner = await createPremiumWorld();
    const intruder = await createPremiumWorld();
    const transactionId = await createTransactionFor(owner);
    const uploaded = await uploadAttachment(owner.id, transactionId, pdfBytes());
    const fileId = uploaded.body.data.fileId as string;

    expect((await downloadAttachment(intruder.id, transactionId, fileId)).status).toBe(404);
    expect((await deleteAttachment(intruder.id, transactionId, fileId)).status).toBe(404);
    expect(await storedAttachmentCount(transactionId)).toBe(1);
  });

  it("does not serve someone else's file id through your own transaction", async () => {
    const owner = await createPremiumWorld();
    const intruder = await createPremiumWorld();
    const uploaded = await uploadAttachment(
      owner.id,
      await createTransactionFor(owner),
      pdfBytes()
    );
    const fileId = uploaded.body.data.fileId as string;
    const ownTransactionId = await createTransactionFor(intruder);
    const filesBefore = countStoredFiles();

    expect((await downloadAttachment(intruder.id, ownTransactionId, fileId)).status).toBe(404);
    expect((await deleteAttachment(intruder.id, ownTransactionId, fileId)).status).toBe(404);
    expect(countStoredFiles()).toBe(filesBefore);
  });

  it("ignores someone else's file id slipped into a transaction update", async () => {
    const owner = await createPremiumWorld();
    const intruder = await createPremiumWorld();
    const uploaded = await uploadAttachment(
      owner.id,
      await createTransactionFor(owner),
      pdfBytes()
    );
    const fileId = uploaded.body.data.fileId as string;
    const ownTransactionId = await createTransactionFor(intruder);

    const { default: request } = await import('supertest');
    const { default: app } = await import('../../../src/app');
    await request(app)
      .put(`/api/transactions/${ownTransactionId}`)
      .set('Authorization', bearer(signTestToken({ userId: intruder.id })))
      .send({ attachments: [{ fileId, name: 'x.pdf', mime: 'application/pdf', size: 1 }] });

    expect(await storedAttachmentCount(ownTransactionId)).toBe(0);
    expect((await downloadAttachment(intruder.id, ownTransactionId, fileId)).status).toBe(404);
  });

  it('requires authentication to download', async () => {
    const owner = await createPremiumWorld();
    const transactionId = await createTransactionFor(owner);
    const uploaded = await uploadAttachment(owner.id, transactionId, pdfBytes());
    const fileId = uploaded.body.data.fileId as string;

    const { default: request } = await import('supertest');
    const { default: app } = await import('../../../src/app');
    const res = await request(app).get(`/api/transactions/${transactionId}/attachments/${fileId}`);

    expect(res.status).toBe(401);
  });
});
