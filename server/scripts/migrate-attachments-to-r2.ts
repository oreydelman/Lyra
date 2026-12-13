import 'dotenv/config';

import { createHash } from 'crypto';
import mongoose, { Types } from 'mongoose';
import * as readline from 'readline';
import { Readable } from 'stream';
import { buffer } from 'stream/consumers';

import { requireR2Config } from '../src/config/r2';
import AttachmentFile from '../src/models/AttachmentFile';
import * as gridFsStore from '../src/repositories/attachmentStores/gridFsStore';
import * as r2Store from '../src/repositories/attachmentStores/r2Store';

const PROD_DB_NAME = 'lyra';

interface Options {
  isDryRun: boolean;
  shouldDeleteOld: boolean;
}

interface Summary {
  copied: number;
  alreadyCopied: number;
  oldDeleted: number;
  failed: number;
}

const main = async () => {
  const options = readOptions();
  console.log(`\nMODE: ${options.isDryRun ? 'DRY RUN (nothing is written)' : 'LIVE'}`);
  console.log(`Old database copies: ${options.shouldDeleteOld ? 'DELETE after verifying' : 'keep'}\n`);

  const uri = requireMongoUri();
  const dbName = parseDbName(uri);
  const { bucket } = requireR2Config();

  if (!(await confirmDatabase(dbName, bucket))) {
    console.log('Name did not match. Nothing was opened.');
    process.exitCode = 1;

    return;
  }

  await mongoose.connect(uri);

  try {
    const summary = await migrateAll(options);
    printSummary(summary);
    process.exitCode = summary.failed > 0 ? 1 : 0;
  } finally {
    await mongoose.disconnect();
  }
};

const migrateAll = async (options: Options): Promise<Summary> => {
  const summary: Summary = { copied: 0, alreadyCopied: 0, oldDeleted: 0, failed: 0 };
  const fileIds = await gridFsStore.findFileIds();
  console.log(`Files still in the database: ${fileIds.length}\n`);

  for (const fileId of fileIds) {
    try {
      await migrateFile(fileId, options, summary);
    } catch (err) {
      summary.failed += 1;
      console.error(`FAILED  ${fileId}: ${err instanceof Error ? err.message : err}`);
    }
  }

  return summary;
};

const migrateFile = async (fileId: Types.ObjectId, options: Options, summary: Summary) => {
  const original = await buffer(gridFsStore.openDownloadStream(fileId) as unknown as Readable);
  const isCopied = !!(await AttachmentFile.exists({ _id: fileId }));

  if (!isCopied) {
    await copyToR2(fileId, original, options.isDryRun);
    summary.copied += 1;
  } else {
    console.log(`SKIP    ${fileId} already copied`);
    summary.alreadyCopied += 1;
  }

  if (options.shouldDeleteOld) {
    await deleteOldCopy(fileId, original, options.isDryRun);
    summary.oldDeleted += 1;
  }
};

const copyToR2 = async (fileId: Types.ObjectId, original: Buffer, isDryRun: boolean) => {
  const workspaceId = await findWorkspaceId(fileId);

  if (isDryRun) {
    console.log(`WOULD COPY  ${fileId}  ${original.length} bytes`);

    return;
  }

  await r2Store.putFile(fileId, original);
  await assertSameContent(fileId, original);
  // Registered only after verifying: from this moment the app reads the file from R2.
  await AttachmentFile.create({ _id: fileId, workspaceId });
  console.log(`COPIED  ${fileId}  ${original.length} bytes, verified`);
};

const deleteOldCopy = async (fileId: Types.ObjectId, original: Buffer, isDryRun: boolean) => {
  if (isDryRun) {
    console.log(`WOULD DELETE OLD  ${fileId}`);

    return;
  }

  await assertSameContent(fileId, original);
  await gridFsStore.deleteFile(fileId);
  console.log(`DELETED OLD  ${fileId}`);
};

const assertSameContent = async (fileId: Types.ObjectId, original: Buffer) => {
  const stored = await buffer(await r2Store.openDownloadStream(fileId));

  if (hashOf(stored) !== hashOf(original)) {
    throw new Error('The copy in R2 does not match the original.');
  }
};

const hashOf = (content: Buffer) => createHash('sha256').update(content).digest('hex');

const findWorkspaceId = async (fileId: Types.ObjectId): Promise<string> => {
  const file = await mongoose.connection.db!.collection('attachments.files').findOne({ _id: fileId });
  const workspaceId = file?.metadata?.workspaceId;

  if (!workspaceId) {
    throw new Error('The file has no workspace id.');
  }

  return String(workspaceId);
};

const printSummary = (summary: Summary) => {
  console.log('\n---------------- SUMMARY ----------------');
  console.log(`Copied to R2:         ${summary.copied}`);
  console.log(`Already copied:       ${summary.alreadyCopied}`);
  console.log(`Old copies deleted:   ${summary.oldDeleted}`);
  console.log(`Failed:               ${summary.failed}`);
};

// npm 7+ swallows --dry-run as its own flag, so DRY_RUN=1 works too.
const readOptions = (): Options => ({
  isDryRun: process.argv.includes('--dry-run') || ['1', 'true'].includes(process.env.DRY_RUN ?? ''),
  shouldDeleteOld: process.argv.includes('--delete-old'),
});

const requireMongoUri = () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not set.');
  }

  return uri;
};

const parseDbName = (uri: string) => {
  const name = new URL(uri).pathname.replace(/^\/+/, '');

  if (!name) {
    throw new Error('Could not parse a database name from MONGO_URI.');
  }

  return decodeURIComponent(name);
};

const confirmDatabase = async (expected: string, bucket: string) => {
  if (expected === PROD_DB_NAME) {
    console.log('!!! PRODUCTION DATABASE !!!');
  }

  console.log(`Target R2 bucket: ${bucket}`);

  const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
  const typed = await new Promise<string>(resolve =>
    prompt.question(`Type "${expected}" to continue: `, resolve)
  );
  prompt.close();

  return typed.trim() === expected;
};

main().catch(err => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
