import { describe, expect, it } from 'vitest';

import {
  countStoredFiles,
  createPremiumWorld,
  createTransactionFor,
  pdfBytes,
  uploadAttachment,
} from '../helpers/attachments';
import { createWorld } from '../helpers/factories';

const UPLOADS_ALLOWED_PER_WINDOW = 30;

describe('upload rate limiting', () => {
  it('does not spend rate-limit budget on requests rejected for missing premium', async () => {
    const freeUser = await createWorld();
    const transactionId = await createTransactionFor(freeUser);

    for (let i = 0; i < UPLOADS_ALLOWED_PER_WINDOW + 5; i += 1) {
      const res = await uploadAttachment(freeUser.id, transactionId, pdfBytes());

      expect(res.status).toBe(403);
    }
  });

  it('blocks uploads past the limit before storing anything', async () => {
    const world = await createPremiumWorld();
    const transactionId = await createTransactionFor(world);

    for (let i = 0; i < UPLOADS_ALLOWED_PER_WINDOW; i += 1) {
      const res = await uploadAttachment(world.id, transactionId, pdfBytes());

      expect(res.status).not.toBe(429);
    }

    const filesBefore = countStoredFiles();
    const blocked = await uploadAttachment(world.id, transactionId, pdfBytes());

    expect(blocked.status).toBe(429);
    expect(countStoredFiles()).toBe(filesBefore);
  });
});
