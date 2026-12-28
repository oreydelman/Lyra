import { z } from 'zod';

import type { McpAccess } from '../../services/mcp/mcpAccess';
import { ITransactionPopulated } from '../../types/Transaction';
import * as readModel from '../readModel';
import {
  collectCategoryIds,
  loadReference,
  resolveCategories,
  resolveNames,
  WorkspaceReference,
} from './reference';
import {
  CATEGORY_NAMES_HINT,
  defineTool,
  isoDayArg,
  monthBounds,
  nameListArg,
  nowInLyraTime,
  parseYearMonth,
  roundMoney,
  SUB_CATEGORIES_NOTICE,
  toIsoDay,
  ToolInputError,
  UNTRUSTED_TEXT_NOTICE,
  yearMonthArg,
} from './toolKit';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;
const MAX_RANGE_DAYS = 731;
const DAY_MS = 24 * 60 * 60 * 1000;

type FoundTransaction = ITransactionPopulated & { amount: number; originalId?: string };

interface PresentationContext {
  reference: WorkspaceReference;
  access: McpAccess;
  memberNames: Map<string, string>;
}

export const searchTransactions = defineTool({
  name: 'searchTransactions',
  title: 'Search transactions',
  description:
    'Find individual transactions and get exact totals for any filter, e.g. "how much did I spend at ' +
    'Wolt this year" or "my 10 largest expenses last month". Filter by month or date range, type, ' +
    'category / account / payment-method names, text, amount range, and whether a file is attached. ' +
    'Totals (count, income, expenses, net) cover every match, not just the returned page. Rows can ' +
    'also carry the comment, who added it, how it was added, the original merchant name, the ' +
    'installment number, whether a bill still waits for approval, and attached files. Fields ' +
    'without a value are left out. Includes projected recurring items inside the range ' +
    '(isProjected), which are not saved yet. Each row has an id for previewCategoryChanges, and ' +
    'canChangeCategory says whether its category can change. Defaults to the current month. ' +
    SUB_CATEGORIES_NOTICE +
    UNTRUSTED_TEXT_NOTICE,
  inputSchema: {
    month: yearMonthArg.describe(
      "Month as YYYY-MM, using Lyra's billing-aware month. Use either month or from/to."
    ),
    from: isoDayArg.describe('Range start, YYYY-MM-DD (inclusive). Max range is 2 years.'),
    to: isoDayArg.describe(
      'Range end, YYYY-MM-DD (inclusive). Defaults to today when from is set.'
    ),
    type: z.enum(['Income', 'Expense', 'Transfer']).optional(),
    categories: nameListArg('Category').describe(CATEGORY_NAMES_HINT),
    accounts: nameListArg('Account'),
    paymentMethods: nameListArg('Payment method'),
    search: z
      .string()
      .max(50)
      .optional()
      .describe('Text contained in the transaction name, comment or original merchant name.'),
    hasFiles: z
      .boolean()
      .optional()
      .describe('Only transactions with, or without, attached files.'),
    minAmount: z.number().nonnegative().optional(),
    maxAmount: z.number().nonnegative().optional(),
    sortBy: z.enum(['date', 'amount']).optional().describe('Default date.'),
    order: z.enum(['asc', 'desc']).optional().describe('Default desc.'),
    limit: z.number().int().min(1).max(MAX_LIMIT).optional().describe(`Default ${DEFAULT_LIMIT}.`),
    offset: z.number().int().min(0).optional().describe('Rows to skip, for paging. Default 0.'),
  },
  run: async (args, { workspaceId, access }) => {
    if (args.hasFiles !== undefined && !access.details) {
      throw new ToolInputError('This connection cannot see which transactions have files.');
    }

    const [reference, members] = await Promise.all([
      loadReference(workspaceId),
      access.details ? readModel.findMembers(workspaceId) : [],
    ]);
    const window = resolveWindow(args);

    const found = await readModel.findTransactions(workspaceId, {
      ...window,
      categoryIds: collectCategoryIds(resolveCategories(args.categories, reference)),
      accountIds: resolveNames('accounts', args.accounts, reference.accounts),
      paymentMethodIds: resolveNames(
        'payment methods',
        args.paymentMethods,
        reference.paymentMethods
      ),
    });

    const matches = (found.data as FoundTransaction[])
      .filter(tx => matchesSearch(tx, args.search, access))
      .filter(tx => args.hasFiles === undefined || hasFiles(tx) === args.hasFiles)
      .filter(tx => !args.type || tx.type === args.type)
      .filter(tx => args.minAmount === undefined || tx.amount >= args.minAmount)
      .filter(tx => args.maxAmount === undefined || tx.amount <= args.maxAmount);

    const sorted = sortTransactions(matches, args.sortBy ?? 'date', args.order ?? 'desc');
    const offset = args.offset ?? 0;
    const limit = args.limit ?? DEFAULT_LIMIT;
    const page = sorted.slice(offset, offset + limit);
    const presentation: PresentationContext = {
      reference,
      access,
      memberNames: new Map(members.map(member => [member.userId, member.name])),
    };

    return {
      range: describeWindow(window),
      totals: sumTotals(matches),
      offset,
      returned: page.length,
      hasMore: offset + page.length < sorted.length,
      transactions: page.map(tx => presentTransaction(tx, presentation)),
    };
  },
});

interface QueryWindow {
  from: Date;
  to: Date;
  targetYear?: number;
  targetMonth?: number;
}

// Mirrors the REST month filter: fetch through the end of the next month so items booked to the
// previous month (belongToPreviousMonth) are still caught, then keep only the effective month.
const monthWindow = (month?: string): QueryWindow => {
  const period = parseYearMonth(month);
  const { start } = monthBounds(period);
  const next = monthBounds({ year: period.year, monthIndex: period.monthIndex + 1 });

  return {
    from: start,
    to: next.end,
    targetYear: period.year,
    targetMonth: period.monthIndex,
  };
};

const resolveWindow = (args: { month?: string; from?: string; to?: string }): QueryWindow => {
  if (args.month && (args.from || args.to)) {
    throw new ToolInputError('Use either month or from/to, not both.');
  }

  if (!args.from && !args.to) {
    return monthWindow(args.month);
  }

  if (!args.from) {
    throw new ToolInputError('from is required when to is set.');
  }

  const from = new Date(`${args.from}T00:00:00.000Z`);
  const to = new Date(`${args.to ?? toIsoDay(nowInLyraTime())}T23:59:59.999Z`);

  if (from > to) {
    throw new ToolInputError('from must not be after to.');
  }

  if ((to.getTime() - from.getTime()) / DAY_MS > MAX_RANGE_DAYS) {
    throw new ToolInputError('The date range is limited to 2 years per call.');
  }

  return { from, to };
};

const describeWindow = (window: QueryWindow) =>
  window.targetYear !== undefined && window.targetMonth !== undefined
    ? { month: `${window.targetYear}-${String(window.targetMonth + 1).padStart(2, '0')}` }
    : { from: toIsoDay(window.from), to: toIsoDay(window.to) };

const sortTransactions = (
  transactions: FoundTransaction[],
  sortBy: 'date' | 'amount',
  order: 'asc' | 'desc'
) => {
  const direction = order === 'asc' ? 1 : -1;
  const keyOf = (tx: FoundTransaction) =>
    sortBy === 'amount' ? tx.amount : new Date(tx.date ?? 0).getTime();

  return [...transactions].sort((a, b) => (keyOf(a) - keyOf(b)) * direction);
};

const sumTotals = (transactions: FoundTransaction[]) => {
  const sumOf = (type: string) =>
    roundMoney(transactions.filter(tx => tx.type === type).reduce((sum, tx) => sum + tx.amount, 0));
  const income = sumOf('Income');
  const expenses = sumOf('Expense');

  return { count: transactions.length, income, expenses, net: roundMoney(income - expenses) };
};

const hasFiles = (tx: FoundTransaction) => Boolean(tx.attachments?.length);

// Comments and merchant names are searched only when the connection may read them, so a match can't
// hint at text the user never shared.
const matchesSearch = (
  tx: FoundTransaction,
  search: string | undefined,
  { details }: McpAccess
): boolean => {
  const wanted = search?.trim().toLowerCase();

  if (!wanted) {
    return true;
  }

  const texts = details ? [tx.name, tx.note, tx.sourceMerchant] : [tx.name];

  return texts.some(text => text?.toLowerCase().includes(wanted));
};

const presentTransaction = (tx: FoundTransaction, context: PresentationContext) => ({
  // A transfer is listed once per account with a made-up id, so it carries the original's.
  id: String(tx.originalId ?? tx._id),
  date: tx.date ? toIsoDay(new Date(tx.date)) : null,
  name: tx.name ?? null,
  type: tx.type,
  amount: tx.amount,
  category: context.reference.nameOf(tx.category?._id) ?? tx.category?.name ?? null,
  categoryId: tx.category?._id ? String(tx.category._id) : null,
  ...context.reference.placeOf(tx.category?._id),
  account: tx.account?.name ?? context.reference.nameOf(tx.account) ?? null,
  fromAccount: tx.fromAccount?.name ?? null,
  toAccount: tx.toAccount?.name ?? null,
  paymentMethod: tx.paymentMethod ? context.reference.nameOf(tx.paymentMethod._id) : null,
  isRecurring: Boolean(tx.templateId),
  isProjected: Boolean(tx.isVirtual),
  canChangeCategory: tx.type === 'Expense' && tx.category?.type !== 'Savings',
  ...(context.access.details ? presentDetails(tx, context) : {}),
});

const ADDED_VIA = {
  manual: 'typed in Lyra',
  csv: 'imported from a file',
  google_pay: 'Google Pay',
  apple_pay: 'Apple Pay',
} as const;

// Lyra itself records recurring payments and balance corrections, and stores them as manual.
const describeOrigin = (tx: FoundTransaction) => {
  if (tx.isVirtual) {
    return undefined;
  }

  if (tx.isBalancingEntry) {
    return 'balance check in Lyra';
  }

  return tx.source === 'manual' && tx.templateId ? 'recurring payment' : ADDED_VIA[tx.source];
};

const presentDetails = (tx: FoundTransaction, { access, memberNames }: PresentationContext) => ({
  comment: tx.note || undefined,
  addedBy: memberNames.get(String(tx.userId)) ?? 'a former member',
  addedVia: describeOrigin(tx),
  originalMerchant: tx.sourceMerchant || undefined,
  installment: tx.installment ? `${tx.installment.number} of ${tx.installment.count}` : undefined,
  isAwaitingApproval: tx.isAwaitingApproval || undefined,
  fileCount: tx.attachments?.length || undefined,
  ...(access.files && hasFiles(tx) ? presentFiles(tx) : {}),
});

// A transfer is listed once per account with a made-up id; its files hang on the original.
const presentFiles = (tx: FoundTransaction) => ({
  transactionId: String(tx.originalId ?? tx._id),
  files: tx.attachments?.map(file => ({
    fileId: String(file.fileId),
    name: file.name,
    type: file.mime,
  })),
});
