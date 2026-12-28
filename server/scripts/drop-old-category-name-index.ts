/**
 * Lets two umbrella categories each have a sub with the same name.
 *
 * The app creates the new unique index by itself when it starts. This only removes the old one,
 * which allows a name once per workspace. No document is read or changed. Safe to run again.
 *
 * Run it from server/, after the release with sub-categories is live:
 *   DRY_RUN=1 npm run migrate:category-names
 *   npm run migrate:category-names
 */
import 'dotenv/config';

import mongoose from 'mongoose';
import * as readline from 'readline';

import { NEW_INDEX, OLD_INDEX, swapCategoryNameIndex } from './categoryNameIndex';

const PROD_DB_NAME = 'lyra';

const isDryRun = process.argv.includes('--dry-run') || process.env.DRY_RUN === '1';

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

const swapIndex = async () => {
  const categories = mongoose.connection.collection('categories');
  const existing = (await categories.indexes()).map(index => index.name);
  console.log(`Indexes on categories: ${existing.join(', ')}`);

  const plan = await swapCategoryNameIndex(categories, isDryRun);

  if (plan === 'new-index-missing') {
    throw new Error(
      `The new index ${NEW_INDEX} is not there yet. Release the version with sub-categories, let the server start once, and run this again.`
    );
  }

  if (plan === 'already-dropped') {
    console.log(`Nothing to do: ${OLD_INDEX} is already gone.`);

    return;
  }

  console.log(`${isDryRun ? 'would drop' : 'dropped'} index ${OLD_INDEX}`);
};

const run = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not set.');
  }

  console.log(`MODE: ${isDryRun ? 'DRY RUN' : 'LIVE'}`);

  if (!(await confirmDatabase(parseDbName(uri)))) {
    console.log('Aborted.');

    return;
  }

  await mongoose.connect(uri, { autoIndex: false });

  try {
    await swapIndex();
  } finally {
    await mongoose.disconnect();
  }
};

run().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
