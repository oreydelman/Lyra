import AdmZip from 'adm-zip';
import { readdirSync } from 'fs';
import mongoose from 'mongoose';
import path from 'path';
import { describe, expect, it } from 'vitest';

import { rehydrateDoc } from '../../../scripts/rehydrateBackup';
import AttachmentFile from '../../../src/models/AttachmentFile';
import User from '../../../src/models/User';
import { buildBackupArchive } from '../../../src/services/backupService';
import { createUser } from '../helpers/factories';

// Logs, temporary codes and credentials that can be issued again. A new model belongs either in
// the backup or here, so leaving one out is always a decision.
const NOT_BACKED_UP = [
  'AuthAuditEvent',
  'AuthCode',
  'AuthThrottle',
  'DailyActivity',
  'DebugSnapshot',
  'DeletionFeedback',
  'Feedback',
  'McpAuditEvent',
  'McpAuthorizationRequest',
  'McpCategoryBatch',
  'McpConnection',
  'McpOAuthClient',
  'McpToken',
  'ShortcutCredential',
  'ShortcutPairingCode',
];

const readBackup = async () => {
  const chunks: Buffer[] = [];

  for await (const chunk of buildBackupArchive()) {
    chunks.push(chunk as Buffer);
  }

  return new AdmZip(Buffer.concat(chunks));
};

const restoredDocs = (zip: AdmZip, collection: string) =>
  (JSON.parse(zip.readAsText(`${collection}.json`)) as unknown[]).map(doc =>
    rehydrateDoc(collection, doc)
  );

describe('database backup', () => {
  it('keeps password hashes, so a restored email user can still sign in', async () => {
    const user = await createUser();
    const updated = await User.updateOne({ _id: user.id }, { 'auth.passwordHash': 'argon2-hash' });
    expect(updated.modifiedCount).toBe(1);

    const restored = restoredDocs(await readBackup(), 'users');

    expect(restored.find(doc => String(doc._id) === user.id)).toMatchObject({
      auth: { passwordHash: 'argon2-hash' },
    });
  });

  it('restores an id stored as text as text, and real ids as ids', async () => {
    const _id = new mongoose.Types.ObjectId();
    const workspaceId = new mongoose.Types.ObjectId().toString();
    await AttachmentFile.create({ _id, workspaceId });

    const [restored] = restoredDocs(await readBackup(), 'attachment_files');

    expect(restored.workspaceId).toBe(workspaceId);
    expect(restored._id).toBeInstanceOf(mongoose.Types.ObjectId);
  });

  it('includes every model that is not deliberately left out, under its collection name', async () => {
    const modelsDir = path.join(__dirname, '../../../src/models');

    for (const file of readdirSync(modelsDir)) {
      await import(path.join(modelsDir, file));
    }

    const expected = Object.values(mongoose.models)
      .filter(model => !NOT_BACKED_UP.includes(model.modelName))
      .map(model => `${model.collection.collectionName}.json`);
    const entries = (await readBackup()).getEntries().map(entry => entry.entryName);

    expect(entries.sort()).toEqual(expected.sort());
  });
});
