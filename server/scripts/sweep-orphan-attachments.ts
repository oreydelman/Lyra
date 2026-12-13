import 'dotenv/config';

import mongoose, { Types } from 'mongoose';
import * as readline from 'readline';

import { getR2Config } from '../src/config/r2';
import AttachmentFile from '../src/models/AttachmentFile';
import * as r2Store from '../src/repositories/attachmentStores/r2Store';

const PROD_DB_NAME = 'lyra';
const BUCKET_NAME = 'attachments';

const parseDbName = (uri: string): string => {
  const name = new URL(uri).pathname.replace(/^\/+/, '').split('?')[0];

  if (!name) {
    throw new Error('Could not parse a database name from MONGO_URI (empty pathname).');
  }

  return decodeURIComponent(name);
};

const resolveDryRun = (): boolean =>
  process.argv.includes('--dry-run') || ['1', 'true'].includes(process.env.DRY_RUN ?? '');

const confirmDatabase = async (dbName: string, dryRun: boolean): Promise<boolean> => {
  console.log('');
  console.log(`  About to sweep orphan attachment files in database: "${dbName}"`);

  if (dryRun) {
    console.log('  *** DRY RUN — nothing will be deleted. ***');
  }

  if (dbName === PROD_DB_NAME) {
    console.log('  !!! PRODUCTION DATABASE !!!');
  }

  console.log('  Type the database name exactly to confirm, or anything else to abort:');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer: string = await new Promise(resolve => rl.question('> ', resolve));
  rl.close();

  return answer.trim() === dbName;
};

const findReferencedFileIds = async (db: mongoose.mongo.Db): Promise<Set<string>> => {
  const rows = await db
    .collection('transactions')
    .find({ 'attachments.0': { $exists: true } }, { projection: { 'attachments.fileId': 1 } })
    .toArray();

  const ids = rows.flatMap(row => (row.attachments as { fileId: Types.ObjectId }[]).map(a => a.fileId));

  return new Set(ids.map(id => id.toString()));
};

const sweep = async (db: mongoose.mongo.Db, dryRun: boolean) => {
  const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: BUCKET_NAME });
  const referenced = await findReferencedFileIds(db);
  const files = await bucket.find({}, { projection: { _id: 1, filename: 1 } }).toArray();
  const orphans = files.filter(file => !referenced.has(file._id.toString()));

  console.log(`Files in bucket: ${files.length}, referenced: ${referenced.size}, orphans: ${orphans.length}`);

  for (const orphan of orphans) {
    console.log(`${dryRun ? 'WOULD DELETE' : 'DELETE'} ${orphan._id.toString()} (${orphan.filename})`);

    if (!dryRun) {
      await bucket.delete(orphan._id);
    }
  }
};

const sweepR2 = async (db: mongoose.mongo.Db, dryRun: boolean) => {
  if (!getR2Config()) {
    console.log('R2 is not configured, skipping R2 files.');

    return;
  }

  const referenced = await findReferencedFileIds(db);
  const entries = await AttachmentFile.find().select('_id').lean<{ _id: Types.ObjectId }[]>();
  const orphans = entries.filter(entry => !referenced.has(entry._id.toString()));

  console.log(`Files in R2: ${entries.length}, orphans: ${orphans.length}`);

  for (const orphan of orphans) {
    console.log(`${dryRun ? 'WOULD DELETE' : 'DELETE'} R2 ${orphan._id.toString()}`);

    if (!dryRun) {
      await r2Store.deleteFile(orphan._id);
      await AttachmentFile.deleteOne({ _id: orphan._id });
    }
  }
};

const main = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not set');
  }

  const dryRun = resolveDryRun();
  console.log(`MODE: ${dryRun ? 'DRY RUN' : 'LIVE'}`);

  const dbName = parseDbName(uri);

  if (!(await confirmDatabase(dbName, dryRun))) {
    console.log('Aborted.');
    process.exit(1);
  }

  await mongoose.connect(uri);

  try {
    await sweep(mongoose.connection.db!, dryRun);
    await sweepR2(mongoose.connection.db!, dryRun);
  } finally {
    await mongoose.disconnect();
  }
};

main().catch(err => {
  console.error(err);
  process.exit(1);
});
