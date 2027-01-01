import { AccountDto } from '@/types/Account';

export const queryKeys = {
  allTransactions: () => ['transactions'],
  // Nested under 'transactions' so every change to a purchase refreshes the wrap.
  yearWrap: (year: number) => ['transactions', 'yearWrap', year],
  storageUsage: () => ['storageUsage'],
  transactions: (filters?: {
    year?: number;
    month?: number;
    categoryIds?: string[];
    accountIds?: string[];
    paymentMethodIds?: string[];
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
  }) => ['transactions', filters ?? {}],
  transaction: (id: string) => ['transactions', id],
  transactionSummary: (year: number, month: number, accountId: string) => [
    'transactionSummary',
    year,
    month,
    accountId,
  ],
  // Nested under 'transactionSummary' so every existing summary invalidation refreshes forecasts.
  balanceForecast: (year: number, month: number, account: AccountDto) => [
    'transactionSummary',
    'forecast',
    year,
    month,
    account._id,
    account.balance,
    account.checkpointDate,
  ],
  transactionCalendar: (from: string, to: string, accountId: string) => [
    'transactions',
    'calendar',
    from,
    to,
    accountId,
  ],
  allCashTimelines: () => ['transactions', 'timeline'],
  // The balance is part of the key, so correcting it asks for the timeline again.
  cashTimeline: (account: AccountDto) => [
    'transactions',
    'timeline',
    account._id,
    account.balance,
    account.checkpointDate,
  ],
  recentTransactions: (accountId: string, limit: number) => [
    'transactions',
    'recent',
    accountId,
    limit,
  ],
  // Not nested under 'transactions': a list refetch must not re-download file bytes.
  transactionAttachment: (transactionId: string, fileId: string) => [
    'attachmentBlob',
    transactionId,
    fileId,
  ],
  // Nested under 'transactions' so every existing allTransactions() invalidation refreshes trends.
  allCategoryTrends: () => ['transactions', 'categoryTrends'],
  categoryTrends: (endMonth: string, months: number, accountId?: string) => [
    'transactions',
    'categoryTrends',
    endMonth,
    months,
    accountId ?? 'all',
  ],
  categoryTransactions: (categoryIds: string[], month: string, sort: string) => [
    'transactions',
    'categoryTrends',
    'list',
    categoryIds.join(','),
    month,
    sort,
  ],
  transactionsCount: () => ['transactions', 'count'],
  transactionsReviewCount: () => ['transactions', 'reviewCount'],
  transactionsReview: () => ['transactions', 'review'],
  quickChips: () => ['transactions', 'quickChips'],
  // Nested under 'transactions' so creating or editing a recurring transaction refreshes the list.
  fixedExpenses: () => ['transactions', 'fixedExpenses'],
  // Nested under 'transactions' so handling a bill anywhere refreshes the row chips and the bell.
  pendingBills: () => ['transactions', 'pendingBills'],
  notifications: () => ['transactions', 'notifications'],
  recurringTemplates: () => ['recurringTemplates'],

  accounts: () => ['accounts'],
  account: (id: string) => ['accounts', id],
  reconcileStatus: (accountId: string) => ['reconcileStatus', accountId],
  linkedTransactionsCount: (accountId: string) => ['transactions', 'linkedCount', accountId],
  accountBalance: (accountId: string, asOf: string) => ['accountBalance', accountId, asOf],

  categories: () => ['categories'],
  category: (id: string) => ['categories', id],
  // Read again each time a dialog opens. Outside 'categories', so deleting one never asks about it.
  categoryImpact: (id: string) => ['categoryImpact', id],
  // Nested under 'categories' so every change to the categories refreshes it.
  movableExpenses: (id: string) => ['categories', id, 'movableExpenses'],

  budgets: (year: number, month?: number, categoryId?: string) => {
    const key: (string | number)[] = ['budgets', year];

    if (month !== undefined) {
      key.push(month);
    }

    if (categoryId !== undefined) {
      key.push(categoryId);
    }

    return key;
  },
  allBudgets: () => ['budgets'],
  budget: (id: string) => ['budgets', id],

  goals: (filter?: { status?: string }) => ['goals', filter ?? {}],
  allGoals: () => ['goals'],
  goal: (id: string) => ['goals', id],
  goalProjection: (id: string) => ['goals', 'projection', id],
  goalGhosts: (month: string) => ['goals', 'ghosts', month],
  allGoalGhosts: () => ['goals', 'ghosts'],

  allInvestments: () => ['investments'],
  investmentSummary: () => ['investments', 'summary'],
  investmentPurchases: () => ['investments', 'purchases'],
  investmentPurchaseTrends: () => ['investments', 'purchases', 'trends'],
  investmentHistory: (range: string, symbols: string[]) => [
    'investments',
    'history',
    range,
    [...symbols].sort().join(','),
  ],
  investmentInstrumentSearch: (query: string) => ['investments', 'instruments', query],

  paymentMethods: () => ['paymentMethods'],
  yearlyChart: (year: number) => ['yearlyChart', year],

  user: () => ['user'],

  adminAnalytics: () => ['admin-analytics'],
  adminRetention: () => ['admin-retention'],
  adminFailures: () => ['admin-failures'],
  adminSignups: () => ['admin-signups'],
  adminYearWrap: () => ['admin-year-wrap'],
  adminRecentActivity: () => ['admin-recent-activity'],
  adminUsers: () => ['admin-users'],
  adminUserSummary: (userId: string) => ['admin-user-summary', userId],
  adminDebugSnapshots: () => ['admin', 'debug-snapshots'],
  adminBalanceBreakdown: (accountId?: string) => ['admin', 'balance-breakdown', accountId ?? null],

  workspaces: () => ['workspaces'],
  invitation: (token: string) => ['invitation', token],

  mcpConnections: () => ['mcpConnections'],
  mcpCategoryBatches: () => ['mcpCategoryBatches'],
  mcpConsentRequest: (requestId: string) => ['mcpConsentRequest', requestId],
};
