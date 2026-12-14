/**
 * Moves flat user fields into premium, consent, preferences, activity and seen.
 *
 *   1. before deploying:  npm run migrate:user-layout
 *   2. after deploying:   REMOVE_OLD=1 npm run migrate:user-layout
 *
 * Add DRY_RUN=1 to see the plan without writing. Safe to run again.
 */
import 'dotenv/config';

import mongoose from 'mongoose';
import * as readline from 'readline';

import { buildUserLayoutPipeline, HAS_OLD_FIELD } from './userLayoutMigration';

const PROD_DB_NAME = 'lyra';

const dryRun = process.argv.includes('--dry-run') || process.env.DRY_RUN === '1';
const removeOld = process.argv.includes('--remove-old') || process.env.REMOVE_OLD === '1';

const parseDbName = (uri: string) => {
  const name = new URL(uri).pathname.replace(/^\/+/, '');

  if (!name) {
    throw new Error('Could not parse a database name from MONGO_URI.');
  }

  return decodeURIComponent(name);
};

const confirmDatabase = async (dbName: string) => {
  if (dbName === PROD_DB_NAME) {
    console.log('\n  !!! PRODUCTION DATABASE !!!');
  }

  console.log(`\n  Database: "${dbName}". Type its name to continue, anything else aborts:`);

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise<string>(resolve => rl.question('> ', resolve));
  rl.close();

  return answer.trim() === dbName;
};

const OLD_INDEX = 'lastActiveAt_-1';

const dropOldIndex = async (users: mongoose.mongo.Collection) => {
  const indexes = await users.indexes();

  if (!indexes.some(index => index.name === OLD_INDEX)) {
    return;
  }

  if (!dryRun) {
    await users.dropIndex(OLD_INDEX);
  }

  console.log(`${dryRun ? 'would drop' : 'dropped'} index ${OLD_INDEX}`);
};

const migrateUsers = async () => {
  const users = mongoose.connection.collection('users');
  const pending = await users.find(HAS_OLD_FIELD, { projection: { _id: 1 } }).toArray();
  console.log(`Users with old fields: ${pending.length}`);

  for (const { _id } of pending) {
    if (!dryRun) {
      await users.updateOne({ _id }, buildUserLayoutPipeline(removeOld));
    }

    console.log(`${dryRun ? 'would update' : 'updated'} user ${_id}`);
  }

  if (removeOld) {
    await dropOldIndex(users);
  }
};

const run = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not set.');
  }

  console.log(`MODE: ${dryRun ? 'DRY RUN' : 'LIVE'} | ${removeOld ? 'copy and REMOVE old fields' : 'copy only'}`);

  if (!(await confirmDatabase(parseDbName(uri)))) {
    console.log('Aborted.');

    return;
  }

  await mongoose.connect(uri);

  try {
    await migrateUsers();
  } finally {
    await mongoose.disconnect();
  }
};

run().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
