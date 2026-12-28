import { describe, expect, it, vi } from 'vitest';

import Goal from '../../../src/models/Goal';
import InvestmentPurchase from '../../../src/models/InvestmentPurchase';
import RecurringTemplate from '../../../src/models/RecurringTemplate';
import Transaction from '../../../src/models/Transaction';
import User from '../../../src/models/User';
import { asUser } from '../helpers/api';
import {
  createPremiumWorld,
  jpegBytes,
  setPremium,
  uploadAttachment,
} from '../helpers/attachments';
import {
  addMember,
  createAccount,
  createCategory,
  createUser,
  seedTransaction,
} from '../helpers/factories';
import { callTool, connectClaude, requestTool } from '../helpers/mcp';

vi.mock('../../../src/services/investments/marketData/YahooMarketDataProvider', () => ({
  YahooMarketDataProvider: class {
    searchSymbols = async () => [];
    getQuotes = async () => ({});
    getDailyCloses = async () => [];
  },
}));

interface Owner {
  userId: string;
  workspaceId: string;
}

interface SeededHousehold {
  // Every text of the household that a connection with full access can read.
  secrets: string[];
  file: { transactionId: string; fileId: string };
}

const MONTH = '2026-11';

// Fills a household with one of everything Claude can read, all marked with the tag.
const fillHousehold = async (tag: string, scope: Owner): Promise<SeededHousehold> => {
  const { userId, workspaceId } = scope;
  await User.updateOne({ _id: userId }, { name: `member-${tag}` });
  const accountId = await createAccount(scope, { name: `account-${tag}`, isPrimary: true });
  const categoryId = await createCategory(scope, 'Expense', `category-${tag}`);
  const goalCategoryId = await createCategory(scope, 'Savings', `savings-${tag}`);
  const transactionId = await seedTransaction({
    ...scope,
    type: 'Expense',
    amountCents: 1000,
    date: '2026-11-03',
    accountId,
    categoryId,
  });
  await Transaction.updateOne(
    { _id: transactionId },
    { name: `transaction-${tag}`, note: `comment-${tag}`, sourceMerchant: `merchant-${tag}` }
  );
  await RecurringTemplate.create({
    userId,
    workspaceId,
    frequency: 'Monthly',
    dayOfMonth: 5,
    startDate: new Date('2026-10-05'),
    name: `recurring-${tag}`,
    note: `recurring-comment-${tag}`,
    type: 'Expense',
    amount: 2000,
    account: accountId,
    category: categoryId,
  });
  await Goal.create({
    userId,
    workspaceId,
    name: `goal-${tag}`,
    description: `goal-description-${tag}`,
    targetAmount: 100000,
    targetDate: new Date('2030-01-01'),
    categoryId: goalCategoryId,
  });
  const uploaded = await uploadAttachment(userId, transactionId, jpegBytes(), {
    filename: `file-${tag}.jpg`,
    contentType: 'image/jpeg',
  });

  expect(uploaded.status).toBe(201);

  return {
    secrets: [
      `member-${tag}`,
      `account-${tag}`,
      `category-${tag}`,
      `transaction-${tag}`,
      `comment-${tag}`,
      `merchant-${tag}`,
      `recurring-${tag}`,
      `recurring-comment-${tag}`,
      `goal-${tag}`,
      `goal-description-${tag}`,
      `file-${tag}.jpg`,
    ],
    file: { transactionId, fileId: uploaded.body.data.fileId },
  };
};

const buyFund = (userId: string, tag: string) =>
  InvestmentPurchase.create({
    userId,
    source: 'yahoo',
    instrumentId: `fund-${tag}`,
    yahooSymbol: `fund-${tag}`,
    displayName: `fund-${tag}`,
    badge: 'F',
    currency: 'ILS',
    date: '2026-11-02',
    priceDate: '2026-11-02',
    amount: 5000,
    priceAtPurchase: 100,
    units: 50,
    unitsSource: 'manual',
    note: `purchase-comment-${tag}`,
  });

const investmentSecrets = (tag: string) => [`fund-${tag}`, `purchase-comment-${tag}`];

const readEverything = async (token: string) => {
  const answers = await Promise.all([
    callTool(token, 'getOverview', { month: MONTH }),
    callTool(token, 'searchTransactions', { from: '2026-01-01', to: '2026-12-31', limit: 200 }),
    callTool(token, 'analyzeSpending', { endMonth: MONTH }),
    callTool(token, 'getCashflow', { month: MONTH }),
    callTool(token, 'getGoals', { status: 'all' }),
    callTool(token, 'getInvestments', { history: 'ALL' }),
  ]);
  answers.forEach(answer => expect(answer.isError).toBeFalsy());

  return JSON.stringify(answers);
};

const expectAll = (text: string, secrets: string[]) =>
  secrets.forEach(secret => expect(text).toContain(secret));

const expectNone = (text: string, secrets: string[]) =>
  secrets.forEach(secret => expect(text).not.toContain(secret));

const createSharedHousehold = async () => {
  const [anna, ben] = [await createUser(), await createUser()];
  await setPremium(anna.id, true);
  const created = await asUser(anna.id).post('/api/workspaces', { name: 'Home' });
  const workspaceId = created.body.data._id as string;
  await addMember(workspaceId, ben.id, 'member');
  await User.updateOne({ _id: anna.id }, { activeWorkspaceId: workspaceId });
  const household = await fillHousehold('shared', { userId: anna.id, workspaceId });

  return { anna, ben, workspaceId, household };
};

describe('data stays inside the connected household', () => {
  it('shows each person everything of their own and nothing of a stranger', async () => {
    const [mine, theirs] = [await createPremiumWorld(), await createPremiumWorld()];
    const own = await fillHousehold('mine', { userId: mine.id, workspaceId: mine.workspaceId });
    const other = await fillHousehold('theirs', {
      userId: theirs.id,
      workspaceId: theirs.workspaceId,
    });
    await buyFund(mine.id, 'mine');
    await buyFund(theirs.id, 'theirs');
    const token = await connectClaude(mine.id, mine.workspaceId, { includeFiles: true });

    const seen = await readEverything(token);

    expectAll(seen, [...own.secrets, ...investmentSecrets('mine')]);
    expectNone(seen, [...other.secrets, ...investmentSecrets('theirs')]);
    expect((await callTool(token, 'readFile', own.file)).isError).toBeFalsy();
    expect((await callTool(token, 'readFile', other.file)).isError).toBe(true);
  });

  it('finds nothing when asked by name for what belongs to a stranger', async () => {
    const [mine, theirs] = [await createPremiumWorld(), await createPremiumWorld()];
    await fillHousehold('mine', { userId: mine.id, workspaceId: mine.workspaceId });
    await fillHousehold('theirs', { userId: theirs.id, workspaceId: theirs.workspaceId });
    const token = await connectClaude(mine.id, mine.workspaceId, { includeFiles: true });

    const byComment = await callTool(token, 'searchTransactions', {
      month: MONTH,
      search: 'comment-theirs',
    });
    const byCategory = await callTool(token, 'searchTransactions', {
      month: MONTH,
      categories: ['category-theirs'],
    });
    const byAccount = await callTool(token, 'getCashflow', {
      month: MONTH,
      account: 'account-theirs',
    });

    expect(byComment.structuredContent.totals.count).toBe(0);
    expect(byCategory.isError).toBe(true);
    expect(byAccount.isError).toBe(true);
  });

  it('keeps the personal and the shared household of one person apart', async () => {
    const { anna, ben, workspaceId, household } = await createSharedHousehold();
    await setPremium(ben.id, true);
    const personal = await fillHousehold('personal', {
      userId: ben.id,
      workspaceId: ben.workspaceId,
    });
    await buyFund(anna.id, 'anna');
    await buyFund(ben.id, 'ben');
    const sharedToken = await connectClaude(ben.id, workspaceId, { includeFiles: true });
    const personalToken = await connectClaude(ben.id, ben.workspaceId, { includeFiles: true });

    const shared = await readEverything(sharedToken);
    const own = await readEverything(personalToken);
    const personalOnly = personal.secrets.filter(secret => secret !== 'member-personal');

    expectAll(shared, household.secrets);
    expectNone(shared, [
      ...personalOnly,
      ...investmentSecrets('anna'),
      ...investmentSecrets('ben'),
    ]);
    expectAll(own, [...personal.secrets, ...investmentSecrets('ben')]);
    expectNone(own, [...household.secrets, ...investmentSecrets('anna')]);
    expect((await callTool(sharedToken, 'readFile', household.file)).isError).toBeFalsy();
    expect((await callTool(sharedToken, 'readFile', personal.file)).isError).toBe(true);
    expect((await callTool(personalToken, 'readFile', household.file)).isError).toBe(true);
  });

  it.each(['leaves', 'is removed'])('stops at once when a member %s', async reason => {
    const { anna, ben, workspaceId, household } = await createSharedHousehold();
    const token = await connectClaude(ben.id, workspaceId, { includeFiles: true });
    expect((await requestTool(token, 'getOverview', {})).status).toBe(200);

    const gone =
      reason === 'leaves'
        ? await asUser(ben.id).post(`/api/workspaces/${workspaceId}/leave`)
        : await asUser(anna.id).delete(`/api/workspaces/${workspaceId}/members/${ben.id}`);
    expect(gone.status).toBe(200);

    const calls = await Promise.all([
      requestTool(token, 'getOverview', {}),
      requestTool(token, 'searchTransactions', { month: MONTH }),
      requestTool(token, 'getCashflow', { month: MONTH }),
      requestTool(token, 'getGoals', {}),
      requestTool(token, 'getInvestments', {}),
      requestTool(token, 'readFile', household.file),
    ]);

    calls.forEach(call => {
      expect(call.status).toBe(401);
      expectNone(call.text, household.secrets);
    });
  });

  it('refuses to connect to a household the person is not in', async () => {
    const { workspaceId } = await createSharedHousehold();
    const stranger = await createUser();

    const res = await asUser(stranger.id).post('/api/mcp/connections/personal', {
      workspaceId,
      name: 'Test',
      includeFiles: true,
    });

    expect(res.status).toBe(403);
  });

  it('never opens a file or names one without the files box', async () => {
    const world = await createPremiumWorld();
    const { file } = await fillHousehold('mine', {
      userId: world.id,
      workspaceId: world.workspaceId,
    });
    const token = await connectClaude(world.id, world.workspaceId, { includeFiles: false });

    const seen = await readEverything(token);

    expect(seen).toContain('comment-mine');
    expectNone(seen, ['file-mine.jpg', file.fileId]);
    expect((await callTool(token, 'readFile', file)).isError).toBe(true);
  });
});
