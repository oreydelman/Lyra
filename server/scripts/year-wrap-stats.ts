import './loadScriptEnv';

import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import mongoose, { Types } from 'mongoose';
import * as readline from 'readline';

import {
  buildYearWrapProfile,
  YEAR_WRAP_KINDS,
  YearWrapEntry,
  YearWrapKind,
  YearWrapProfile,
} from '../../shared/utils/yearWrap/profile';
import { isExcludedEmail } from '../src/utils/excludedEmails';

dayjs.extend(utc);
dayjs.extend(timezone);

// Only reads, and prints group counts only. There is deliberately no per-record logging:
// no ids, names, emails or amounts may reach the console.

const TZ = 'Asia/Jerusalem';
const YEAR = 2026;
const PROD_DB_NAME = 'lyra';
const MIN_BUDGET_MONTHS = 3;
const DRY_RUN = process.argv.includes('--dry-run') || process.env.DRY_RUN === '1';

type Db = mongoose.mongo.Db;

interface UserRow {
  _id: Types.ObjectId;
  email?: string;
  role?: string;
}

interface TransactionRow {
  userId: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  type: YearWrapEntry['type'];
  date?: Date;
  createdAt: Date;
  templateId?: Types.ObjectId;
  importBatchId?: Types.ObjectId;
  isAwaitingApproval?: boolean;
  isBalancingEntry?: boolean;
}

interface MemberRow {
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
}

interface Household {
  memberIds: string[];
  isShared: boolean;
  hasBudgets: boolean;
  profile: YearWrapProfile;
}

const loadRows = async <T>(db: Db, collection: string, fields: string[], filter = {}) =>
  (await db
    .collection(collection)
    .find(filter, { projection: Object.fromEntries(fields.map(field => [field, 1])) })
    .toArray()) as unknown as T[];

const groupBy = <T>(items: T[], keyOf: (item: T) => string): Map<string, T[]> => {
  const groups = new Map<string, T[]>();
  items.forEach(item => {
    const group = groups.get(keyOf(item)) ?? [];
    group.push(item);
    groups.set(keyOf(item), group);
  });

  return groups;
};

const toDay = (date: Date): string => dayjs(date).tz(TZ).format('YYYY-MM-DD');

const toEntry = (row: TransactionRow): YearWrapEntry => ({
  day: toDay(row.date ?? row.createdAt),
  type: row.type,
  isRecurring: Boolean(row.templateId),
  isImported: Boolean(row.importBatchId),
  isAwaitingApproval: row.isAwaitingApproval,
  isBalancingEntry: row.isBalancingEntry,
});

const loadHouseholds = async (db: Db) => {
  const users = (await loadRows<UserRow>(db, 'users', ['email', 'role'])).filter(
    user => user.role !== 'admin' && !isExcludedEmail(user.email ?? '')
  );
  const userIds = new Set(users.map(user => String(user._id)));

  const members = (
    await loadRows<MemberRow>(db, 'workspace_members', ['workspaceId', 'userId'])
  ).filter(member => userIds.has(String(member.userId)));

  const transactions = (
    await loadRows<TransactionRow>(db, 'transactions', [
      'userId',
      'workspaceId',
      'type',
      'date',
      'createdAt',
      'templateId',
      'importBatchId',
      'isAwaitingApproval',
      'isBalancingEntry',
    ])
  ).filter(row => userIds.has(String(row.userId)));

  const budgets = await loadRows<{ workspaceId?: Types.ObjectId; month: number }>(
    db,
    'budgets',
    ['workspaceId', 'month'],
    { year: YEAR }
  );

  const entriesByWorkspace = groupBy(transactions, row => String(row.workspaceId));
  const budgetsByWorkspace = groupBy(budgets, row => String(row.workspaceId));
  const today = toDay(new Date());

  const households: Household[] = [...groupBy(members, m => String(m.workspaceId))].map(
    ([workspaceId, workspaceMembers]) => ({
      memberIds: workspaceMembers.map(m => String(m.userId)),
      isShared: workspaceMembers.length > 1,
      hasBudgets:
        new Set((budgetsByWorkspace.get(workspaceId) ?? []).map(b => b.month)).size >=
        MIN_BUDGET_MONTHS,
      profile: buildYearWrapProfile(
        (entriesByWorkspace.get(workspaceId) ?? []).map(toEntry),
        YEAR,
        today
      ),
    })
  );

  return { userIds: [...userIds], households, transactions };
};

// A person in several workspaces is counted once, by the fullest wrap they can open.
const bestHouseholdPerUser = (userIds: string[], households: Household[]) => {
  const rank = (household?: Household) =>
    household ? YEAR_WRAP_KINDS.indexOf(household.profile.kind) : -1;

  return userIds.map(userId =>
    households
      .filter(household => household.memberIds.includes(userId))
      .reduce<Household | undefined>(
        (best, household) => (rank(household) > rank(best) ? household : best),
        undefined
      )
  );
};

const share = (part: number, whole: number): string =>
  `${String(part).padStart(5)}  ${whole ? Math.round((part / whole) * 100) : 0}%`;

const printLine = (label: string, part: number, whole: number) =>
  console.log(`  ${label.padEnd(44)}${share(part, whole)}`);

const printTitle = (title: string) => console.log(`\n${title}\n${'-'.repeat(60)}`);

const printBuckets = (title: string, values: number[], starts: number[]) => {
  printTitle(title);
  starts.forEach((from, i) => {
    const next = starts[i + 1];
    const label =
      next === undefined ? `${from}+` : next - 1 === from ? `${from}` : `${from}-${next - 1}`;
    const inBucket = values.filter(v => v >= from && (next === undefined || v < next)).length;

    printLine(label, inBucket, values.length);
  });
};

const printKinds = (title: string, kinds: YearWrapKind[]) => {
  printTitle(title);
  YEAR_WRAP_KINDS.forEach(kind =>
    printLine(kind, kinds.filter(k => k === kind).length, kinds.length)
  );
};

const printReport = (
  userIds: string[],
  households: Household[],
  transactions: TransactionRow[]
) => {
  const best = bestHouseholdPerUser(userIds, households);
  const perUser = groupBy(
    transactions.filter(row => toDay(row.date ?? row.createdAt).startsWith(`${YEAR}-`)),
    row => String(row.userId)
  );
  const profiles = households.map(household => household.profile);

  console.log(`\nRegistered users counted: ${userIds.length}`);
  console.log(`Households (workspaces) counted: ${households.length}`);

  printBuckets(
    `USERS BY TRANSACTIONS DATED IN ${YEAR}`,
    userIds.map(id => perUser.get(id)?.length ?? 0),
    [0, 1, 2, 5, 10, 30, 100, 300]
  );
  printBuckets(
    'HOUSEHOLDS BY DIFFERENT DAYS WITH SPENDING',
    profiles.map(p => p.spendingDays),
    [0, 1, 3, 7, 14, 30, 90, 180]
  );
  printBuckets(
    'HOUSEHOLDS BY MONTHS WITH SPENDING',
    profiles.map(p => p.spendingMonths),
    [0, 1, 2, 3, 6, 9, 12]
  );
  printKinds(
    'WRAP TYPE PER USER',
    best.map(household => household?.profile.kind ?? 'empty')
  );
  printKinds(
    'WRAP TYPE PER HOUSEHOLD',
    profiles.map(p => p.kind)
  );

  const billHouseholds = households.filter(
    h => h.profile.kind === 'notEnough' && h.profile.recurringExpenses > 0
  );

  printTitle(
    `THE ${billHouseholds.length} HOUSEHOLDS WITH BILLS BUT NO WRAP: EVERYDAY EXPENSES THEY ADDED`
  );
  [
    ['None, only recurring bills', 0, 0],
    ['1-9', 1, 9],
    ['10 or more, on too few days', 10, Infinity],
  ].forEach(([label, from, to]) =>
    printLine(
      String(label),
      billHouseholds.filter(
        h => h.profile.everydayExpenses >= Number(from) && h.profile.everydayExpenses <= Number(to)
      ).length,
      billHouseholds.length
    )
  );
  printLine(
    'Nothing of their own in the last 90 days',
    billHouseholds.filter(h => h.profile.isQuietLately).length,
    billHouseholds.length
  );

  const withStory = households.filter(h => ['short', 'full'].includes(h.profile.kind));
  const flags: [string, (h: Household) => boolean][] = [
    ['Shared (2+ members)', h => h.isShared],
    [`Budgets in ${MIN_BUDGET_MONTHS}+ months`, h => h.hasBudgets],
    ['Started in July or later', h => h.profile.joinedMidYear],
    ['Had a gap of 60+ days', h => h.profile.hasLongGap],
    ['Nothing in the last 90 days', h => h.profile.isQuietLately],
    ['Imported a file', h => h.profile.hasImport],
    ['Income in most months', h => h.profile.hasRegularIncome],
    ['Has recurring bills', h => h.profile.recurringExpenses > 0],
  ];

  printTitle(`AMONG THE ${withStory.length} HOUSEHOLDS WITH ENOUGH FOR A STORY`);
  flags.forEach(([label, has]) => printLine(label, withStory.filter(has).length, withStory.length));
  console.log('');
};

const confirmDatabase = async (uri: string): Promise<boolean> => {
  const dbName = decodeURIComponent(new URL(uri).pathname.replace(/^\/+/, ''));

  if (!dbName) {
    throw new Error('Could not parse a database name from MONGO_URI.');
  }

  console.log(`\nMODE: ${DRY_RUN ? 'DRY RUN' : 'LIVE'} (this script only reads in both modes)`);

  if (dbName === PROD_DB_NAME) {
    console.log('!!! PRODUCTION DATABASE !!!');
  }

  const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise<string>(resolve =>
    prompt.question(`Type the database name "${dbName}" to continue: `, resolve)
  );
  prompt.close();

  return answer === dbName;
};

const run = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error(
      'MONGO_URI is required (set it in .env or point ENV_FILE at a file that has it).'
    );
  }

  if (!(await confirmDatabase(uri))) {
    console.log('Name did not match. Nothing was read.');

    return;
  }

  await mongoose.connect(uri, { autoIndex: false });
  const { userIds, households, transactions } = await loadHouseholds(mongoose.connection.db!);

  printReport(userIds, households, transactions);
};

run()
  .catch(error => {
    console.error('Year wrap stats failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
