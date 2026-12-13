import { describe, expect, it } from 'vitest';

import Transaction from '../../../src/models/Transaction';
import {
  countStoredFiles,
  createPremiumWorld,
  createTransactionFor,
  deleteAttachment,
  pdfBytes,
  uploadAttachment,
} from '../helpers/attachments';

describe('deleting a file', () => {
  it('removes it from storage and from the transaction', async () => {
    const world = await createPremiumWorld();
    const transactionId = await createTransactionFor(world);
    const uploaded = await uploadAttachment(world.id, transactionId, pdfBytes());
    const filesBefore = countStoredFiles();

    const res = await deleteAttachment(world.id, transactionId, uploaded.body.data.fileId);

    expect(res.status).toBeLessThan(300);
    expect(countStoredFiles()).toBe(filesBefore - 1);
    expect((await Transaction.findById(transactionId).lean())?.attachments).toHaveLength(0);
  });
});
