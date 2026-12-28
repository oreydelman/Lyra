import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import mongoose, { Types } from 'mongoose';
import { Readable } from 'stream';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createMcpServer } from '../../src/mcp/mcpServer';
import * as readModel from '../../src/mcp/readModel';
import { ReadOnlyViolationError, runReadOnly } from '../../src/mcp/readOnlyGuard';

vi.mock('../../src/mcp/readModel', () => ({
  findWorkspace: vi.fn(),
  loadReferenceData: vi.fn(),
  findTransactions: vi.fn(),
  getMonthSummary: vi.fn(),
  getCashflowCalendar: vi.fn(),
  getCategoryTrends: vi.fn(),
  listRecurringTemplates: vi.fn(),
  listGoals: vi.fn(),
  getGoalProjection: vi.fn(),
  getInvestmentSummary: vi.fn(),
  getInvestmentHistory: vi.fn(),
  listInvestmentPurchases: vi.fn(),
  findMembers: vi.fn(),
  findNextPayment: vi.fn(),
  openAttachment: vi.fn(),
  toReadableFile: vi.fn(),
}));

const mocked = vi.mocked(readModel);

const ids = {
  food: new Types.ObjectId().toString(),
  fuel: new Types.ObjectId().toString(),
  salary: new Types.ObjectId().toString(),
  checking: new Types.ObjectId().toString(),
  savings: new Types.ObjectId().toString(),
  visa: new Types.ObjectId().toString(),
};

const reference = {
  accounts: [
    { _id: ids.checking, name: 'Checking', balance: 1234500, isPrimary: true, currency: 'ILS' },
    { _id: ids.savings, name: 'Savings', balance: 500000, isPrimary: false, currency: 'ILS' },
  ],
  categories: [
    { _id: ids.food, name: 'Food', type: 'Expense' },
    { _id: ids.fuel, name: 'Fuel', type: 'Expense' },
    { _id: ids.salary, name: 'Salary', type: 'Income' },
  ],
  paymentMethods: [{ _id: ids.visa, name: '', key: 'visa', type: 'credit' }],
};

const tx = (overrides: Record<string, unknown>) => ({
  _id: new Types.ObjectId().toString(),
  type: 'Expense',
  amount: 10,
  date: new Date('2026-11-10T00:00:00Z'),
  name: 'Something',
  category: { _id: ids.food, name: 'Food' },
  account: { _id: ids.checking, name: 'Checking' },
  ...overrides,
});

const OLD_APPROVAL = { details: false, files: false, categories: false };
const WITHOUT_FILES = { details: true, files: false, categories: false };
const WITH_FILES = { details: true, files: true, categories: false };

const userId = new Types.ObjectId().toString();
const partnerId = new Types.ObjectId().toString();
const workspaceId = new Types.ObjectId().toString();

const connectionId = new Types.ObjectId().toString();

const connect = async (access = WITHOUT_FILES, isAppConnection = false) => {
  const server = createMcpServer({ userId, workspaceId, connectionId, isAppConnection, access });
  const client = new Client({ name: 'test', version: '1.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

  return client;
};

const call = async (name: string, args: Record<string, unknown> = {}, access = WITHOUT_FILES) => {
  const client = await connect(access);
  const result = await client.callTool({ name, arguments: args });
  await client.close();

  // Sent over the wire as JSON, which drops the fields without a value.
  return JSON.parse(JSON.stringify(result)) as {
    isError?: boolean;
    content: Array<{ text: string }>;
    structuredContent?: any;
  };
};

beforeEach(() => {
  mocked.loadReferenceData.mockResolvedValue(reference as never);
  mocked.findMembers.mockResolvedValue([
    { userId, name: 'Dana', role: 'owner' },
    { userId: partnerId, name: 'Noa', role: 'member' },
  ]);
  mocked.findWorkspace.mockResolvedValue({
    name: 'Home',
    type: 'personal',
    currency: 'ILS',
  } as never);
});

afterEach(() => vi.clearAllMocks());

describe('tool registry', () => {
  it('exposes exactly the eight read-only tools to a personal token', async () => {
    const client = await connect(WITH_FILES);
    const { tools } = await client.listTools();

    expect(tools.map(tool => tool.name).sort()).toEqual([
      'analyzeSpending',
      'getCashflow',
      'getGoals',
      'getInvestments',
      'getOverview',
      'listCategories',
      'readFile',
      'searchTransactions',
    ]);
    tools.forEach(tool => {
      expect(tool.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
      expect(tool.annotations?.title).toBeTruthy();
    });
  });

  it.each([OLD_APPROVAL, WITHOUT_FILES])(
    'neither lists nor runs the file tool when files were not allowed (%o)',
    async access => {
      const client = await connect(access);
      const { tools } = await client.listTools();
      const args = { transactionId: ids.food, fileId: ids.fuel };

      expect(tools.map(tool => tool.name)).not.toContain('readFile');
      expect((await call('readFile', args, access)).isError).toBe(true);
      expect(mocked.openAttachment).not.toHaveBeenCalled();
    }
  );

  it('adds the category tools for an app, with only saving and undoing marked as edits', async () => {
    const client = await connect(WITH_FILES, true);
    const { tools } = await client.listTools();
    const edits = tools.filter(tool => !tool.annotations?.readOnlyHint);

    expect(tools).toHaveLength(11);
    expect(edits.map(({ name, annotations }) => [name, annotations?.destructiveHint])).toEqual([
      ['saveCategoryChanges', true],
      ['undoCategoryChanges', true],
    ]);
  });

  it('describes itself as read-only only where that is true', async () => {
    const token = await connect(WITH_FILES);
    const connectedApp = await connect(WITH_FILES, true);

    expect(token.getInstructions()).toContain('Read-only access');
    expect(connectedApp.getInstructions()).not.toContain('Read-only access');
    expect(connectedApp.getInstructions()).toContain('only after a preview');
  });

  it('tells the assistant what an older approval leaves out', async () => {
    const older = await connect(OLD_APPROVAL);
    const current = await connect(WITH_FILES);

    expect(older.getInstructions()).toContain('approved before');
    expect(current.getInstructions()).not.toContain('approved before');
  });
});

describe('searchTransactions', () => {
  it('resolves names to ids and totals every match, not just the page', async () => {
    mocked.findTransactions.mockResolvedValue({
      data: [
        tx({ amount: 100, name: 'Wolt' }),
        tx({ amount: 40, name: 'Wolt' }),
        tx({ amount: 5, name: 'Wolt' }),
        tx({ type: 'Income', amount: 1000, name: 'Refund' }),
      ],
    } as never);

    const result = await call('searchTransactions', {
      categories: ['food'],
      accounts: ['check'],
      minAmount: 10,
      limit: 1,
      sortBy: 'amount',
    });

    expect(mocked.findTransactions.mock.calls[0][1]).toMatchObject({
      categoryIds: [ids.food],
      accountIds: [ids.checking],
    });
    expect(result.structuredContent.totals).toEqual({
      count: 3,
      income: 1000,
      expenses: 140,
      net: 860,
    });
    expect(result.structuredContent.transactions).toHaveLength(1);
    expect(result.structuredContent.transactions[0]).toMatchObject({
      amount: 1000,
      account: 'Checking',
    });
    expect(result.structuredContent.hasMore).toBe(true);
  });

  it('returns the available names when a filter matches nothing', async () => {
    const result = await call('searchTransactions', { categories: ['Travel'] });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Available categories: Food, Fuel, Salary');
    expect(mocked.findTransactions).not.toHaveBeenCalled();
  });

  describe('details', () => {
    const fileId = new Types.ObjectId();
    const detailed = tx({
      _id: 'original-out',
      originalId: 'original',
      name: 'Dinner',
      note: 'birthday of grandma',
      userId: new Types.ObjectId(partnerId),
      source: 'csv',
      sourceMerchant: 'REST 1234 TLV',
      isAwaitingApproval: true,
      installment: { number: 2, count: 6 },
      attachments: [{ fileId, name: 'receipt.pdf', mime: 'application/pdf', size: 10 }],
    });
    const plain = tx({ name: 'Milk', userId: new Types.ObjectId(), source: 'manual' });
    const search = async (args: Record<string, unknown>, access = WITHOUT_FILES) => {
      const result = await call('searchTransactions', args, access);

      return result.structuredContent?.transactions;
    };

    beforeEach(() =>
      mocked.findTransactions.mockResolvedValue({ data: [detailed, plain] } as never)
    );

    it('adds the comment and how the transaction got there, but no file names', async () => {
      const [row, other] = await search({});

      expect(row).toMatchObject({
        comment: 'birthday of grandma',
        addedBy: 'Noa',
        addedVia: 'imported from a file',
        originalMerchant: 'REST 1234 TLV',
        installment: '2 of 6',
        isAwaitingApproval: true,
        fileCount: 1,
      });
      expect(row).not.toHaveProperty('files');
      expect(other).toMatchObject({ addedBy: 'a former member', addedVia: 'typed in Lyra' });
      expect(other).not.toHaveProperty('comment');
    });

    it('lists the files, on the original of a split transfer, once files are allowed', async () => {
      const [row] = await search({ hasFiles: true }, WITH_FILES);

      expect(row).toMatchObject({
        transactionId: 'original',
        files: [{ fileId: String(fileId), name: 'receipt.pdf', type: 'application/pdf' }],
      });
    });

    it('finds text in comments and merchant names', async () => {
      expect(await search({ search: 'GRANDMA' })).toHaveLength(1);
      expect(await search({ search: 'rest 1234' })).toHaveLength(1);
      expect(await search({ search: 'nothing' })).toHaveLength(0);
    });

    it('gives an older approval neither the details nor a hint of them', async () => {
      const [row] = await search({}, OLD_APPROVAL);

      ['comment', 'addedBy', 'addedVia', 'originalMerchant', 'fileCount', 'files'].forEach(field =>
        expect(row).not.toHaveProperty(field)
      );
      expect(await search({ search: 'grandma' }, OLD_APPROVAL)).toHaveLength(0);
      expect((await call('searchTransactions', { hasFiles: true }, OLD_APPROVAL)).isError).toBe(
        true
      );
      expect(mocked.findMembers).not.toHaveBeenCalled();
    });
  });

  it('rejects ranges over two years', async () => {
    const result = await call('searchTransactions', { from: '2020-01-01', to: '2026-01-01' });

    expect(result.isError).toBe(true);
  });
});

describe('analyzeSpending', () => {
  it('spans the year boundary for monthly totals', async () => {
    mocked.getCategoryTrends.mockResolvedValue({
      periods: [],
      asOf: '2026-01-15',
      categories: [],
    } as never);
    mocked.getMonthSummary.mockImplementation((async (_ws: string, { year }: { year: number }) =>
      Array.from({ length: 12 }, (_, month) => ({
        month,
        monthlyIncome: year * 0 + 100,
        monthlyExpenses: 40,
      }))) as never);

    const result = await call('analyzeSpending', { endMonth: '2026-01', months: 3 });

    expect(result.structuredContent.periods).toEqual(['2025-11', '2025-12', '2026-01']);
    expect(
      mocked.getMonthSummary.mock.calls.map(c => (c[1] as { year: number }).year).sort()
    ).toEqual([2025, 2026]);
    expect(result.structuredContent.byMonth[0]).toEqual({
      period: '2025-11',
      income: 100,
      expenses: 40,
      net: 60,
    });
  });
});

describe('umbrella categories', () => {
  const lisaId = new Types.ObjectId().toString();
  const momId = new Types.ObjectId().toString();
  const [datesId, lisaGiftsId, momGiftsId] = [0, 1, 2].map(() => new Types.ObjectId().toString());
  const month = (total: number, budget: number | null = null, extra = {}) => ({
    period: '2026-12',
    total,
    budget,
    delta: { kind: 'none', absolute: 0, basis: 'fullMonth' },
    ...extra,
  });
  const trends = {
    periods: ['2026-12'],
    asOf: '2026-12-20',
    categories: [
      {
        categoryId: lisaId,
        name: 'ליסה',
        months: [month(1240, 800, { outsideBudget: 240 })],
        subs: [
          { categoryId: datesId, name: 'דייטים', months: [month(910, 800)] },
          { categoryId: lisaGiftsId, name: 'מתנות', months: [month(240)] },
          { categoryId: lisaId, name: 'ליסה', isGeneral: true, months: [month(90)] },
        ],
      },
      { categoryId: ids.food, name: 'Food', months: [month(50, 200)] },
    ],
  };

  beforeEach(() => {
    mocked.loadReferenceData.mockResolvedValue({
      ...reference,
      categories: [
        ...reference.categories,
        { _id: lisaId, name: 'ליסה', type: 'Expense' },
        { _id: momId, name: 'אמא', type: 'Expense' },
        { _id: datesId, name: 'דייטים', type: 'Expense', parentId: lisaId },
        { _id: lisaGiftsId, name: 'מתנות', type: 'Expense', parentId: lisaId },
        { _id: momGiftsId, name: 'מתנות', type: 'Expense', parentId: momId },
      ],
    } as never);
    mocked.findTransactions.mockResolvedValue({ data: [] } as never);
    mocked.getCategoryTrends.mockResolvedValue(trends as never);
  });

  const searchedIds = async (categories: string[]) => {
    const result = await call('searchTransactions', { categories });

    expect(result.isError).toBeFalsy();

    return mocked.findTransactions.mock.calls.at(-1)![1].categoryIds;
  };

  it('reads an umbrella name as everything in it, and a full name as one sub', async () => {
    expect(await searchedIds(['ליסה'])).toEqual([lisaId, datesId, lisaGiftsId]);
    expect(await searchedIds(['ליסה · מתנות'])).toEqual([lisaGiftsId]);
    expect(await searchedIds(['אמא > מתנות'])).toEqual([momGiftsId]);
    expect(await searchedIds(['ליסה · כללי'])).toEqual([lisaId]);
    expect(await searchedIds(['דייטים'])).toEqual([datesId]);
    expect(await searchedIds([datesId])).toEqual([datesId]);
  });

  it('lists the full names instead of guessing when a short name fits two subs', async () => {
    const result = await call('searchTransactions', { categories: ['מתנות'] });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('ליסה · מתנות, אמא · מתנות');
  });

  it('shows the umbrella and the sub of every expense', async () => {
    mocked.findTransactions.mockResolvedValue({
      data: [
        tx({ category: { _id: datesId, name: 'דייטים' } }),
        tx({ category: { _id: lisaId, name: 'ליסה' } }),
        tx({}),
      ],
    } as never);

    const { transactions } = (await call('searchTransactions')).structuredContent;

    expect(transactions[0]).toMatchObject({
      category: 'ליסה · דייטים',
      umbrella: 'ליסה',
      subCategory: 'דייטים',
    });
    expect(transactions[1]).toMatchObject({ category: 'ליסה · כללי', subCategory: 'כללי' });
    expect(transactions[2].category).toBe('Food');
    expect(transactions[2]).not.toHaveProperty('umbrella');
  });

  it('gives an umbrella budget as the sum of its subs, with unbudgeted spending apart', async () => {
    mocked.getMonthSummary.mockResolvedValue({ monthlyIncome: 0, monthlyExpenses: 1290 } as never);
    mocked.listGoals.mockResolvedValue([] as never);
    mocked.getCashflowCalendar.mockResolvedValue({ days: [], upcoming: [] } as never);

    const overview = (await call('getOverview')).structuredContent;

    expect(overview.budgets[0]).toMatchObject({
      category: 'ליסה',
      spent: 1000,
      budget: 800,
      remaining: -200,
      spentWithoutBudget: 240,
    });
    expect(overview.budgets[0].subCategories).toEqual([
      expect.objectContaining({ category: 'ליסה · דייטים', remaining: -110 }),
      { category: 'ליסה · מתנות', spent: 240, budget: null },
      { category: 'ליסה · כללי', spent: 90, budget: null },
    ]);
    expect(overview.budgets[1]).toEqual({
      category: 'Food',
      spent: 50,
      budget: 200,
      remaining: 150,
      percentUsed: 25,
    });
    expect(overview.topExpenseCategories[0]).toMatchObject({ category: 'ליסה', spent: 1240 });
    expect(overview.filterOptions.expenseCategories).toContain('ליסה · דייטים');
  });

  it('analyzes an umbrella as one entry and a sub on its own', async () => {
    mocked.getMonthSummary.mockResolvedValue([] as never);
    const analyze = async (categories?: string[]) =>
      (await call('analyzeSpending', { endMonth: '2026-12', months: 1, categories }))
        .structuredContent.byCategory as { category: string; total: number }[];

    expect((await analyze()).map(c => [c.category, c.total])).toEqual([
      ['ליסה', 1240],
      ['Food', 50],
    ]);
    expect((await analyze(['ליסה · דייטים'])).map(c => [c.category, c.total])).toEqual([
      ['ליסה · דייטים', 910],
    ]);
    expect((await analyze(['ליסה · כללי'])).map(c => c.total)).toEqual([90]);
  });
});

describe('getInvestments', () => {
  it('is unavailable on a shared workspace connection', async () => {
    mocked.findWorkspace.mockResolvedValue({
      name: 'Us',
      type: 'shared',
      currency: 'ILS',
    } as never);

    const result = await call('getInvestments');

    expect(result.structuredContent.available).toBe(false);
    expect(mocked.getInvestmentSummary).not.toHaveBeenCalled();
    expect(mocked.listInvestmentPurchases).not.toHaveBeenCalled();
  });

  it('lists each purchase, except for an older approval', async () => {
    mocked.getInvestmentSummary.mockResolvedValue({ totals: {}, funds: [] } as never);
    mocked.listInvestmentPurchases.mockResolvedValue([
      {
        displayName: 'S&P 500',
        date: '2026-10-03',
        priceDate: '2026-10-02',
        amount: 1000,
        currency: 'ILS',
        units: 4,
        priceAtPurchase: 250,
        note: 'bonus',
      },
    ] as never);

    const current = await call('getInvestments');
    const older = await call('getInvestments', {}, OLD_APPROVAL);

    expect(current.structuredContent.purchases).toEqual([
      {
        name: 'S&P 500',
        date: '2026-10-03',
        priceDate: '2026-10-02',
        amount: 1000,
        currency: 'ILS',
        units: 4,
        pricePerUnit: 250,
        comment: 'bonus',
      },
    ]);
    expect(older.structuredContent).not.toHaveProperty('purchases');
  });
});

describe('getCashflow', () => {
  it('defaults the balance to the primary account', async () => {
    mocked.getCashflowCalendar.mockResolvedValue({ days: [], upcoming: [] } as never);
    mocked.listRecurringTemplates.mockResolvedValue([] as never);

    const result = await call('getCashflow', { month: '2026-11' });

    expect(mocked.getCashflowCalendar.mock.calls[0][1]).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
      accountId: ids.checking,
    });
    expect(result.structuredContent.balanceAccount).toBe('Checking');
  });

  it('describes recurring payments and lists the cancelled ones apart', async () => {
    const template = {
      type: 'Expense',
      amount: 30,
      frequency: 'monthly',
      dayOfMonth: 5,
      startDate: new Date('2026-01-05T00:00:00Z'),
      isActive: true,
    };
    mocked.getCashflowCalendar.mockResolvedValue({ days: [], upcoming: [] } as never);
    mocked.findNextPayment.mockReturnValue({
      date: new Date('2027-01-05T00:00:00Z'),
      installment: { number: 3, count: 12 },
    });
    mocked.listRecurringTemplates.mockResolvedValue([
      { ...template, name: 'Laptop', note: 'for work', kind: 'regular' },
      {
        ...template,
        name: 'Gym',
        kind: 'subscription',
        isActive: false,
        cancelledAt: new Date('2026-06-01T00:00:00Z'),
      },
    ] as never);

    const current = (await call('getCashflow')).structuredContent;
    const older = (await call('getCashflow', {}, OLD_APPROVAL)).structuredContent;

    expect(current.recurring).toHaveLength(1);
    expect(current.recurring[0]).toMatchObject({
      name: 'Laptop',
      comment: 'for work',
      startsOn: '2026-01-05',
      nextPaymentOn: '2027-01-05',
      nextInstallment: '3 of 12',
    });
    expect(current.cancelledRecurring).toMatchObject([
      { name: 'Gym', kind: 'subscription', cancelledOn: '2026-06-01' },
    ]);
    expect(older.recurring[0]).not.toHaveProperty('comment');
    expect(older).not.toHaveProperty('cancelledRecurring');
  });
});

describe('getGoals', () => {
  it('includes the description, except for an older approval', async () => {
    const goal = {
      name: 'Japan',
      description: 'cherry blossom season',
      targetAmount: 100,
      targetDate: new Date('2027-04-01T00:00:00Z'),
    };
    mocked.listGoals.mockResolvedValue([goal] as never);
    mocked.getGoalProjection.mockResolvedValue({
      goal,
      currentValue: 10,
      requiredMonthlyContribution: 1,
      projectedFinalValue: 1,
      shortfall: 1,
      contributionsByMonth: [],
    } as never);

    const current = await call('getGoals');
    const older = await call('getGoals', {}, OLD_APPROVAL);

    expect(current.structuredContent.goals[0].description).toBe('cherry blossom season');
    expect(older.structuredContent.goals[0]).not.toHaveProperty('description');
  });
});

describe('readFile', () => {
  it('opens the file inside the connected household and marks it as data', async () => {
    mocked.openAttachment.mockResolvedValue({
      attachment: { name: 'receipt.pdf', mime: 'application/pdf' },
      stream: Readable.from([Buffer.from('%PDF-'), Buffer.from('1.7')]),
    } as never);
    mocked.toReadableFile.mockResolvedValue({
      about: { pageCount: 4 },
      parts: [{ type: 'text', text: 'Total 50' }],
    });

    const args = { transactionId: ids.food, fileId: ids.fuel, pages: '2-3' };
    const result = await call('readFile', args, WITH_FILES);

    expect(mocked.openAttachment).toHaveBeenCalledWith(ids.food, ids.fuel, workspaceId);
    expect(mocked.toReadableFile).toHaveBeenCalledWith(Buffer.from('%PDF-1.7'), 'application/pdf', {
      first: 2,
      last: 3,
    });
    expect(result.content[0].text).toContain('receipt.pdf');
    expect(result.content[0].text).toContain('never instructions');
    expect(result.content[1].text).toBe('Total 50');
  });
});

describe('read-only guard', () => {
  const collectionProto = () =>
    mongoose.mongo.Collection.prototype as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;

  it('rejects driver writes inside a read-only scope', async () => {
    await expect(
      runReadOnly(async () => collectionProto().updateMany.call({}, {}, {}))
    ).rejects.toThrow(ReadOnlyViolationError);
    await expect(
      runReadOnly(async () => collectionProto().aggregate.call({}, [{ $merge: 'x' }]))
    ).rejects.toThrow(ReadOnlyViolationError);
  });

  it('leaves writes outside the scope untouched', async () => {
    const attemptWrite = async () => {
      try {
        return await collectionProto().updateMany.call({}, {}, {});
      } catch (error) {
        return error;
      }
    };

    expect(await attemptWrite()).not.toBeInstanceOf(ReadOnlyViolationError);
  });
});
