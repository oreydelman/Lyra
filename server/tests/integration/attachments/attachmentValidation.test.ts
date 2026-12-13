import request from 'supertest';
import { describe, expect, it } from 'vitest';

import app from '../../../src/app';
import Transaction from '../../../src/models/Transaction';
import { bearer, signTestToken } from '../../helpers/tokens';
import {
  countStoredFiles,
  createPremiumWorld,
  createTransactionFor,
  jpegBytes,
  MB,
  pdfBytes,
  pngBytes,
  uploadAttachment,
  webpBytes,
  windowsExecutableBytes,
} from '../helpers/attachments';

const storedAttachments = async (transactionId: string) =>
  (await Transaction.findById(transactionId).lean())?.attachments ?? [];

const setup = async () => {
  const world = await createPremiumWorld();
  const transactionId = await createTransactionFor(world);

  return { world, transactionId };
};

describe('allowed file types', () => {
  it.each([
    ['PDF', pdfBytes(), 'receipt.pdf', 'application/pdf'],
    ['JPEG', jpegBytes(), 'photo.jpg', 'image/jpeg'],
    ['PNG', pngBytes(), 'scan.png', 'image/png'],
    ['WebP', webpBytes(), 'photo.webp', 'image/webp'],
  ])('accepts a %s', async (_label, content, filename, contentType) => {
    const { world, transactionId } = await setup();

    const res = await uploadAttachment(world.id, transactionId, content, { filename, contentType });

    expect(res.status).toBe(201);
    expect(res.body.data.mime).toBe(contentType);
    expect(res.body.data.name).toBe(filename);
  });
});

describe('rejected file types', () => {
  it('rejects an executable renamed to .pdf and declared as a PDF', async () => {
    const { world, transactionId } = await setup();
    const filesBefore = countStoredFiles();

    const res = await uploadAttachment(world.id, transactionId, windowsExecutableBytes(), {
      filename: 'receipt.pdf',
      contentType: 'application/pdf',
    });

    expect(res.status).toBe(400);
    expect(await storedAttachments(transactionId)).toHaveLength(0);
    expect(countStoredFiles()).toBe(filesBefore);
  });

  it('rejects an HTML file declared as an image', async () => {
    const { world, transactionId } = await setup();

    const res = await uploadAttachment(
      world.id,
      transactionId,
      Buffer.from('<html><script>alert(1)</script></html>'),
      { filename: 'photo.png', contentType: 'image/png' }
    );

    expect(res.status).toBe(400);
  });

  it('rejects a plain text file', async () => {
    const { world, transactionId } = await setup();

    const res = await uploadAttachment(world.id, transactionId, Buffer.from('just some text'), {
      filename: 'notes.txt',
      contentType: 'text/plain',
    });

    expect(res.status).toBe(400);
  });

  it('rejects an empty file', async () => {
    const { world, transactionId } = await setup();

    const res = await uploadAttachment(world.id, transactionId, Buffer.alloc(0));

    expect(res.status).toBe(400);
  });

  it('rejects a request without a file field', async () => {
    const { world, transactionId } = await setup();

    const res = await request(app)
      .post(`/api/transactions/${transactionId}/attachments`)
      .set('Authorization', bearer(signTestToken({ userId: world.id })))
      .field('name', 'receipt.pdf');

    expect(res.status).toBe(400);
  });

  it('decides the stored type from the file contents, not from what the client declares', async () => {
    const { world, transactionId } = await setup();

    const res = await uploadAttachment(world.id, transactionId, pdfBytes(), {
      filename: 'sneaky.png',
      contentType: 'image/png',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.mime).toBe('application/pdf');
  });

  it('strips path separators from the stored file name', async () => {
    const { world, transactionId } = await setup();

    const res = await uploadAttachment(world.id, transactionId, pdfBytes(), {
      filename: '../../etc/passwd.pdf',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.name).not.toMatch(/[\\/]/);
  });
});

describe('file size', () => {
  it('accepts a file of exactly 10MB', async () => {
    const { world, transactionId } = await setup();

    const res = await uploadAttachment(world.id, transactionId, pdfBytes(10 * MB));

    expect(res.status).toBe(201);
    expect(res.body.data.size).toBe(10 * MB);
  });

  it('rejects a file one byte over 10MB', async () => {
    const { world, transactionId } = await setup();
    const filesBefore = countStoredFiles();

    const res = await uploadAttachment(world.id, transactionId, pdfBytes(10 * MB + 1));

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/10MB/);
    expect(await storedAttachments(transactionId)).toHaveLength(0);
    expect(countStoredFiles()).toBe(filesBefore);
  });
});

describe('files per transaction', () => {
  it('accepts five files and rejects the sixth', async () => {
    const { world, transactionId } = await setup();

    for (let i = 0; i < 5; i += 1) {
      const res = await uploadAttachment(world.id, transactionId, pdfBytes(), {
        filename: `file-${i}.pdf`,
      });

      expect(res.status).toBe(201);
    }

    const filesBefore = countStoredFiles();
    const sixth = await uploadAttachment(world.id, transactionId, pdfBytes());

    expect(sixth.status).toBe(400);
    expect(await storedAttachments(transactionId)).toHaveLength(5);
    expect(countStoredFiles()).toBe(filesBefore);
  });
});
