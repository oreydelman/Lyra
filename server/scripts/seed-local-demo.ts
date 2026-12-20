import * as crypto from 'crypto';
import dotenv from 'dotenv';
import mongoose, { Types } from 'mongoose';
import * as readline from 'readline';

// Only the local env file, so a production MONGO_URI from .env can never be picked up.
dotenv.config({ path: process.env.ENV_FILE ?? '.env.claude' });

import Account from '../src/models/Account';
import Budget from '../src/models/Budget';
import Category from '../src/models/Category';
import PaymentMethod from '../src/models/PaymentMethod';
import RecurringTemplate from '../src/models/RecurringTemplate';
import Transaction from '../src/models/Transaction';
import User from '../src/models/User';
import { computeAccountBalance } from '../src/services/balanceService';
import { createDefaultEntitiesForNewUser } from '../src/services/userService';
import { createPersonalWorkspaceForNewUser } from '../src/services/workspaceService';

const EMAIL = 'lyra.il.app@gmail.com';
const LOCAL_HOSTS = ['127.0.0.1', 'localhost'];
const CHECKPOINT_DATE = new Date(Date.UTC(2026, 5, 1));
const TARGET_BALANCE_CENTS = 4_418_850;
const CARD_BILLING_DAY = 2;
// Later card purchases are left out so a test card statement has something missing to find.
const LAST_CARD_MONTH = 9;
const MONTHS = [5, 6, 7, 8, 9, 10, 11];
const TODAY = new Date(Date.UTC(2026, 11, 14));

type Method = 'card' | 'bank';

interface SeedRow {
  name: string;
  type: 'Income' | 'Expense';
  categoryKey: string;
  method: Method;
  day: number;
  amounts: number[];
  isRecurring?: boolean;
  includeRecentCard?: boolean;
}

// One amount per month from June to December, in shekels.
const SEED_ROWS: SeedRow[] = [
  { name: 'משכורת', type: 'Income', categoryKey: 'salary', method: 'bank', day: 1, amounts: [11660, 11660, 11660, 11660, 11660, 11660, 11660] },
  { name: 'שכר דירה', type: 'Expense', categoryKey: 'housing', method: 'bank', day: 2, amounts: [2900, 2900, 2900, 2900, 2900, 2900, 2900], isRecurring: true },
  { name: 'אינטרנט', type: 'Expense', categoryKey: 'utilities', method: 'bank', day: 10, amounts: [99.9, 99.9, 99.9, 99.9, 99.9, 99.9, 99.9], isRecurring: true },
  { name: 'חדר כושר', type: 'Expense', categoryKey: 'health', method: 'bank', day: 5, amounts: [189, 189, 189, 189, 189, 189, 189], isRecurring: true },
  { name: 'חשמל', type: 'Expense', categoryKey: 'utilities', method: 'bank', day: 12, amounts: [386.4, 452.1, 497.8, 441.3, 318.9, 287.5, 352.2] },
  { name: 'שופרסל', type: 'Expense', categoryKey: 'groceries', method: 'card', day: 7, amounts: [512.3, 468.9, 534.1, 601.7, 455.2, 0, 0] },
  { name: 'ויקטורי', type: 'Expense', categoryKey: 'groceries', method: 'card', day: 21, amounts: [278.4, 312.6, 255.9, 340.2, 298.7, 0, 0] },
  { name: 'דלק', type: 'Expense', categoryKey: 'transportation', method: 'card', day: 14, amounts: [310, 285, 330, 295, 305, 0, 0] },
  { name: 'קפה ומאפה', type: 'Expense', categoryKey: 'dining_out', method: 'card', day: 18, amounts: [96, 142, 88, 164, 121, 0, 0] },
  { name: 'סינמה סיטי', type: 'Expense', categoryKey: 'entertainment', method: 'card', day: 25, amounts: [84, 0, 112, 0, 96, 0, 0] },
  { name: 'נטפליקס', type: 'Expense', categoryKey: 'subscriptions', method: 'card', day: 5, amounts: [54.9, 54.9, 54.9, 54.9, 54.9, 0, 54.9], includeRecentCard: true },
];

const BUDGETS = [
  { categoryKey: 'groceries', limit: 1800 },
  { categoryKey: 'dining_out', limit: 500 },
  { categoryKey: 'transportation', limit: 700 },
  { categoryKey: 'utilities', limit: 600 },
];

const isDryRun = () =>
  process.argv.some(arg => arg.startsWith('--dry-run')) || process.env.DRY_RUN === '1';

const parseLocalDbName = (uri: string) => {
  const url = new URL(uri);
  const name = url.pathname.replace(/^\/+/, '');

  if (!LOCAL_HOSTS.includes(url.hostname)) {
    throw new Error(`This seed only runs against a local database, not ${url.hostname}.`);
  }

  if (!name) {
    throw new Error('MONGO_URI has no database name.');
  }

  return name;
};

const confirmDatabase = async (dbName: string) => {
  console.log(`\nDatabase: "${dbName}"\nType the database name to confirm:`);

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer: string = await new Promise(resolve => rl.question('> ', resolve));

  rl.close();

  return answer.trim() === dbName;
};

const seedId = (...parts: string[]) =>
  new Types.ObjectId(
    crypto.createHash('sha1').update(['local-demo', ...parts].join(':')).digest('hex').slice(0, 24)
  );

const toCents = (shekels: number) => Math.round(shekels * 100);

const dateIn = (month: number, day: number) => new Date(Date.UTC(2026, month, day));

const nothingToShowAgain = () => ({
  'consent.termsAt': new Date(),
  'consent.privacyAt': new Date(),
  'consent.version': process.env.CURRENT_TERMS_VERSION ?? 'v1.0',
  'consent.analytics': 'rejected',
  'activity.onboarded': true,
  'seen.feedbackSurveyAt': new Date(),
  'seen.premiumGiftAt': new Date(),
  'seen.monthlyReportMonth': '2026-11',
});

const createUser = async () => {
  const user = await User.create({
    email: EMAIL,
    name: 'Lyra Demo',
    providers: [{ provider: 'google', providerId: 'local-demo' }],
  });
  const userId = user._id.toString();
  const workspaceId = await createPersonalWorkspaceForNewUser(userId, user.displayCurrency);

  await createDefaultEntitiesForNewUser(userId, workspaceId);
  console.log(`  [user] created _id=${userId}`);

  return (await User.findById(userId))!;
};

const markEverythingSeen = async (userId: Types.ObjectId) => {
  await User.updateOne({ _id: userId }, { $set: nothingToShowAgain() });
  console.log(`  [user] consent and seen flags set _id=${userId}`);
};

const loadOwned = async (workspaceId: Types.ObjectId) => {
  const [account, card, bank, categories] = await Promise.all([
    Account.findOne({ workspaceId, isPrimary: true }),
    PaymentMethod.findOne({ workspaceId, key: 'credit_card' }),
    PaymentMethod.findOne({ workspaceId, key: 'immediate_debit' }),
    Category.find({ workspaceId }),
  ]);

  if (!account || !card || !bank) {
    throw new Error('The workspace is missing its default account or payment methods.');
  }

  const categoryId = (key: string) => {
    const category = categories.find(c => c.key === key);

    if (!category) {
      throw new Error(`Missing category ${key}`);
    }

    return category._id;
  };

  return { account, card, bank, categoryId };
};

type Owned = Awaited<ReturnType<typeof loadOwned>>;

const insertOnce = async (
  model: mongoose.Model<any>,
  label: string,
  doc: { _id: Types.ObjectId }
) => {
  const result = await model.updateOne(
    { _id: doc._id },
    { $setOnInsert: doc },
    { upsert: true }
  );

  console.log(`  [${label}] ${result.upsertedCount ? 'inserted' : 'exists'} _id=${doc._id}`);
};

const seedRow = async (row: SeedRow, owned: Owned, userId: Types.ObjectId, workspaceId: Types.ObjectId) => {
  const shared = {
    name: row.name,
    type: row.type,
    category: owned.categoryId(row.categoryKey),
    paymentMethod: row.method === 'card' ? owned.card._id : owned.bank._id,
    account: owned.account._id,
    userId,
    workspaceId,
  };
  const templateId = row.isRecurring ? seedId('template', row.name) : undefined;
  const rows = MONTHS.map((month, index) => ({ month, amount: row.amounts[index] })).filter(
    ({ month, amount }) =>
      amount > 0 &&
      dateIn(month, row.day) <= TODAY &&
      (row.method === 'bank' || row.includeRecentCard || month <= LAST_CARD_MONTH)
  );

  if (templateId) {
    await insertOnce(RecurringTemplate, `recurring ${row.name}`, {
      ...shared,
      _id: templateId,
      frequency: 'Monthly',
      amount: toCents(rows[rows.length - 1].amount),
      dayOfMonth: row.day,
      startDate: dateIn(rows[0].month, row.day),
      lastGeneratedDate: dateIn(rows[rows.length - 1].month, row.day),
      isActive: true,
    } as never);
  }

  for (const { month, amount } of rows) {
    await insertOnce(Transaction, `tx ${row.name} ${month + 1}/2026`, {
      ...shared,
      _id: seedId('tx', row.name, String(month)),
      date: dateIn(month, row.day),
      amount: toCents(amount),
      source: 'manual',
      ...(templateId && { templateId, frequency: 'Monthly' }),
    } as never);
  }
};

const setTargetBalance = async (owned: Owned, workspaceId: Types.ObjectId) => {
  const accountId = owned.account._id;

  await Account.updateOne(
    { _id: accountId },
    { checkpointBalance: 0, checkpointDate: CHECKPOINT_DATE }
  );

  const { finalBalance } = await computeAccountBalance(workspaceId.toString(), String(accountId));

  await Account.updateOne(
    { _id: accountId },
    { checkpointBalance: TARGET_BALANCE_CENTS - finalBalance, balance: TARGET_BALANCE_CENTS }
  );
  console.log(`  [account] balance set to ${TARGET_BALANCE_CENTS / 100} _id=${accountId}`);
};

const seed = async () => {
  const user = (await User.findOne({ email: EMAIL })) ?? (await createUser());
  const userId = new Types.ObjectId(String(user._id));
  const workspaceId = user.activeWorkspaceId!;

  await markEverythingSeen(userId);

  const owned = await loadOwned(workspaceId);

  await PaymentMethod.updateOne({ _id: owned.card._id }, { billingDay: CARD_BILLING_DAY });

  for (const row of SEED_ROWS) {
    await seedRow(row, owned, userId, workspaceId);
  }

  for (const budget of BUDGETS) {
    await insertOnce(Budget, `budget ${budget.categoryKey}`, {
      _id: seedId('budget', budget.categoryKey),
      userId,
      workspaceId,
      categoryId: owned.categoryId(budget.categoryKey),
      year: TODAY.getUTCFullYear(),
      month: TODAY.getUTCMonth(),
      limit: toCents(budget.limit),
    } as never);
  }

  await setTargetBalance(owned, workspaceId);
};

const main = async () => {
  const uri = process.env.MONGO_URI ?? '';
  const dbName = parseLocalDbName(uri);
  const dryRun = isDryRun();

  console.log(`>>> MODE: ${dryRun ? 'DRY RUN (no writes)' : 'LIVE'} <<<`);

  if (!(await confirmDatabase(dbName))) {
    console.log('Aborted.');
    return;
  }

  if (dryRun) {
    console.log(`WOULD seed user ${EMAIL}: ${SEED_ROWS.length} expense/income series, ${BUDGETS.length} budgets.`);
    return;
  }

  await mongoose.connect(uri);
  await seed();
  await mongoose.disconnect();
};

main().catch(err => {
  console.error(err);
  process.exit(1);
});
