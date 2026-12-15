import {
  GetTransactionsOptions,
  GetTransactionSummaryQuery,
} from '../../schemas/transactionSchemas';
import { ITransactionPopulated } from '../../types/Transaction';
import * as accountService from '../accountService';
import * as budgetService from '../budgetService';
import * as categoryService from '../categoryService';
import * as paymentMethodService from '../paymentMethodService';
import * as transactionService from '../transactions/transactionService';
import { getActiveWorkspaceIdOrThrow } from '../workspaceService';
import { fetchApiQuota, fetchAvailableModels } from './geminiAdminApi';

type ToolArgs = Record<string, unknown>;

interface ToolContext {
  userId: string;
  workspaceId: string;
}

type ToolHandler = (args: ToolArgs, context: ToolContext) => Promise<unknown>;

interface ExecuteChatToolInput {
  toolName: string;
  args: ToolArgs;
  userId: string;
  isAdmin: boolean;
}

const MAX_TABLE_ROWS = 20;

export const executeChatTool = async ({
  toolName,
  args,
  userId,
  isAdmin,
}: ExecuteChatToolInput): Promise<unknown> => {
  const adminHandler = isAdmin ? adminToolHandlers.get(toolName) : undefined;

  if (adminHandler) {
    return adminHandler();
  }

  const handler = toolHandlers.get(toolName);

  if (!handler) {
    return { error: `Unknown tool: ${toolName}` };
  }

  try {
    const workspaceId = (await getActiveWorkspaceIdOrThrow(userId)).toString();

    return await handler(args, { userId, workspaceId });
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
};

const getTransactions: ToolHandler = async (args, { workspaceId }) => {
  const options: GetTransactionsOptions = {
    from: toDate(args.from),
    to: toDate(args.to),
    targetYear: args.targetYear as number | undefined,
    targetMonth: args.targetMonth as number | undefined,
    sort: 'desc',
    categoryIds: args.categoryId ? [args.categoryId as string] : undefined,
    paymentMethodIds: args.paymentMethodId ? [args.paymentMethodId as string] : undefined,
    accountId: args.accountId as string | undefined,
    search: args.search as string | undefined,
    type: toIncomeOrExpense(args.type),
  };
  const found = await transactionService.findAll(workspaceId, options);
  const transactions = (Array.isArray(found) ? found : found.data) as ITransactionPopulated[];

  return {
    formatted: formatTransactionsAsTable(transactions),
    raw: transactions,
    count: transactions.length,
  };
};

const getTransactionSummary: ToolHandler = (args, { workspaceId }) => {
  const query: GetTransactionSummaryQuery = {
    year: args.year as number,
    month: args.month as number | undefined,
    accountId: args.accountId as string | undefined,
    from: toDate(args.from),
  };

  return transactionService.getTransactionSummary(workspaceId, query);
};

const getAccounts: ToolHandler = async (args, { workspaceId }) => {
  const accounts = await accountService.findAll(workspaceId);

  return {
    accounts: accounts.filter(
      account => matchesPrimary(account, args) && matchesSearch(account, args)
    ),
  };
};

const getCategories: ToolHandler = async (args, { userId, workspaceId }) => {
  const categories = await categoryService.findAll(workspaceId, userId);

  return {
    categories: categories.filter(
      category => matchesType(category, args) && matchesSearch(category, args)
    ),
  };
};

const getPaymentMethods: ToolHandler = async (args, { workspaceId }) => {
  const paymentMethods = await paymentMethodService.findAll(workspaceId);

  return paymentMethods.filter(
    method =>
      matchesType(method, args) && matchesPrimary(method, args) && matchesSearch(method, args)
  );
};

const getBudgets: ToolHandler = (args, { workspaceId }) =>
  budgetService.findAll(workspaceId, {
    year: args.year as number,
    month: args.month as number | undefined,
    ...(args.categoryId !== undefined && { categoryId: args.categoryId as string }),
  });

// Maps, not objects: the model picks the name, and a name like "constructor" must not match.
const toolHandlers = new Map<string, ToolHandler>([
  ['getTransactions', getTransactions],
  ['getTransactionSummary', getTransactionSummary],
  ['getAccounts', getAccounts],
  ['getCategories', getCategories],
  ['getPaymentMethods', getPaymentMethods],
  ['getBudgets', getBudgets],
]);

const adminToolHandlers = new Map<string, () => Promise<unknown>>([
  ['getAvailableModels', fetchAvailableModels],
  ['checkApiQuota', fetchApiQuota],
]);

const toDate = (value: unknown) => (value ? new Date(value as string) : undefined);

const toIncomeOrExpense = (type: unknown) =>
  type === 'Income' || type === 'Expense' ? type : undefined;

const matchesPrimary = (item: { isPrimary?: boolean }, { isPrimary }: ToolArgs) =>
  !isPrimary || item.isPrimary === isPrimary;

const matchesType = (item: { type?: string }, { type }: ToolArgs) => !type || item.type === type;

const matchesSearch = (item: { name?: string }, { search }: ToolArgs) =>
  !search || (item.name ?? '').toLowerCase().includes((search as string).toLowerCase());

const formatTransactionsAsTable = (transactions: ITransactionPopulated[]): string => {
  if (transactions.length === 0) {
    return 'No transactions found.';
  }

  const rows = transactions.slice(0, MAX_TABLE_ROWS).map(formatTransactionRow).join('\n');

  return `| Date | Category | Type | Amount | Account |\n|---|---|---|---|---|\n${rows}`;
};

const formatTransactionRow = (transaction: ITransactionPopulated) => {
  const date = transaction.date ? new Date(transaction.date).toLocaleDateString() : 'N/A';

  return `| ${date} | ${transaction.category?.name || 'N/A'} | ${transaction.type} | $${transaction.amount.toFixed(2)} | ${transaction.account?.name || 'N/A'} |`;
};
