import { FunctionDeclarationSchema, SchemaType, Tool } from '@google/generative-ai';

// The SDK type demands a `format` on enum fields that the API does not need, hence the casts.
const baseTools: Tool[] = [
  {
    functionDeclarations: [
      {
        name: 'getTransactions',
        description:
          "Fetch the user's transactions with rich filtering. Supports pagination, date ranges, type (Income/Expense/Transfer), category, payment method, and account filters.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: {
            page: { type: SchemaType.INTEGER, description: 'Page number (1-based)' },
            limit: { type: SchemaType.INTEGER, description: 'Max transactions per page' },
            from: { type: SchemaType.STRING, description: 'Start date (ISO 8601)' },
            to: { type: SchemaType.STRING, description: 'End date (ISO 8601)' },
            targetYear: { type: SchemaType.INTEGER, description: 'Filter by year' },
            targetMonth: { type: SchemaType.INTEGER, description: 'Filter by month (0-11)' },
            type: {
              type: SchemaType.STRING,
              enum: ['Income', 'Expense', 'Transfer'],
              description: 'Transaction type',
            },
            categoryId: { type: SchemaType.STRING, description: 'Filter by category ID' },
            paymentMethodId: {
              type: SchemaType.STRING,
              description: 'Filter by payment method ID',
            },
            accountId: { type: SchemaType.STRING, description: 'Filter by account ID' },
            search: { type: SchemaType.STRING, description: 'Search by transaction name' },
          },
        } as unknown as FunctionDeclarationSchema,
      },
      {
        name: 'getTransactionSummary',
        description:
          'Returns aggregated financial summary data — total income, total expenses, and per-category breakdown.',
        parameters: {
          type: SchemaType.OBJECT,
          properties: {
            year: { type: SchemaType.INTEGER, description: 'Year to summarize (required)' },
            month: { type: SchemaType.INTEGER, description: 'Month to summarize (0=Jan, 11=Dec)' },
            accountId: { type: SchemaType.STRING, description: 'Scope to specific account' },
          },
          required: ['year'],
        } as unknown as FunctionDeclarationSchema,
      },
      {
        name: 'getAccounts',
        description:
          'Fetch all user bank/financial accounts with current balances, institution names, and account numbers.',
        parameters: {
          type: SchemaType.OBJECT,
          properties: {
            isPrimary: {
              type: SchemaType.BOOLEAN,
              description: 'Return only primary account',
            },
            search: {
              type: SchemaType.STRING,
              description: 'Search by account name or institution',
            },
          },
        } as unknown as FunctionDeclarationSchema,
      },
      {
        name: 'getCategories',
        description:
          'Fetch all user-defined spending and income categories with name, type, color, and icon.',
        parameters: {
          type: SchemaType.OBJECT,
          properties: {
            type: {
              type: SchemaType.STRING,
              enum: ['Income', 'Expense'],
              description: 'Filter by type',
            },
            search: { type: SchemaType.STRING, description: 'Search by category name' },
          },
        } as unknown as FunctionDeclarationSchema,
      },
      {
        name: 'getPaymentMethods',
        description:
          'Fetch all user payment methods (credit cards, debit cards, bank transfers, PayPal, etc.).',
        parameters: {
          type: SchemaType.OBJECT,
          properties: {
            type: {
              type: SchemaType.STRING,
              enum: ['Credit', 'Debit', 'BankTransfer', 'PayPal', 'Other'],
              description: 'Filter by payment method type',
            },
            isPrimary: {
              type: SchemaType.BOOLEAN,
              description: 'Return only primary payment method',
            },
            search: {
              type: SchemaType.STRING,
              description: 'Search by payment method name',
            },
          },
        } as unknown as FunctionDeclarationSchema,
      },
      {
        name: 'getBudgets',
        description:
          "Fetch the user's monthly spending budgets tied to specific categories, years, and months.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: {
            year: { type: SchemaType.INTEGER, description: 'Filter by year' },
            month: { type: SchemaType.INTEGER, description: 'Filter by month (0-11)' },
            categoryId: { type: SchemaType.STRING, description: 'Filter by category ID' },
          },
        } as unknown as FunctionDeclarationSchema,
      },
    ],
  },
];

const adminTools: Tool[] = [
  {
    functionDeclarations: [
      {
        name: 'getAvailableModels',
        description: 'Check which AI models are available and their supported methods. Admin only.',
        parameters: {
          type: SchemaType.OBJECT,
          properties: {},
        } as unknown as FunctionDeclarationSchema,
      },
      {
        name: 'checkApiQuota',
        description: 'Check the current API quota limits and usage. Admin only.',
        parameters: {
          type: SchemaType.OBJECT,
          properties: {},
        } as unknown as FunctionDeclarationSchema,
      },
    ],
  },
];

export const getToolsForUser = (isAdmin: boolean): Tool[] =>
  isAdmin ? [...baseTools, ...adminTools] : baseTools;
