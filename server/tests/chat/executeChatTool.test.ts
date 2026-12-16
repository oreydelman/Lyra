import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as accountService from '../../src/services/accountService';
import * as budgetService from '../../src/services/budgetService';
import { executeChatTool } from '../../src/services/chat/executeChatTool';
import * as transactionService from '../../src/services/transactions/transactionService';
import { getActiveWorkspaceIdOrThrow } from '../../src/services/workspaceService';

vi.mock('../../src/services/accountService', () => ({ findAll: vi.fn() }));
vi.mock('../../src/services/budgetService', () => ({ findAll: vi.fn() }));
vi.mock('../../src/services/categoryService', () => ({ findAll: vi.fn() }));
vi.mock('../../src/services/paymentMethodService', () => ({ findAll: vi.fn() }));
vi.mock('../../src/services/transactions/transactionService', () => ({
  findAll: vi.fn(),
  getTransactionSummary: vi.fn(),
}));
vi.mock('../../src/services/workspaceService', () => ({ getActiveWorkspaceIdOrThrow: vi.fn() }));

const WORKSPACE_ID = 'workspace-1';

const runTool = (toolName: string, args: Record<string, unknown> = {}, isAdmin = false) =>
  executeChatTool({ toolName, args, userId: 'user-1', isAdmin });

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getActiveWorkspaceIdOrThrow).mockResolvedValue(WORKSPACE_ID as never);
  vi.mocked(transactionService.findAll).mockResolvedValue({ data: [] } as never);
});

describe('executeChatTool', () => {
  it('looks up budgets in the month the model asked for', async () => {
    await runTool('getBudgets', { year: 2026, month: 0 });

    expect(budgetService.findAll).toHaveBeenCalledWith(WORKSPACE_ID, { year: 2026, month: 0 });
  });

  it.each([
    ['Income', 'Income'],
    ['Expense', 'Expense'],
    ['Transfer', undefined],
    [undefined, undefined],
  ])('turns the transaction type %s into the filter %s', async (type, expected) => {
    await runTool('getTransactions', { type });

    expect(transactionService.findAll).toHaveBeenCalledWith(
      WORKSPACE_ID,
      expect.objectContaining({ type: expected })
    );
  });

  it('filters accounts by name, ignoring case', async () => {
    vi.mocked(accountService.findAll).mockResolvedValue([
      { name: 'Leumi' },
      { name: 'Hapoalim' },
    ] as never);

    expect(await runTool('getAccounts', { search: 'LEU' })).toEqual({
      accounts: [{ name: 'Leumi' }],
    });
  });

  it.each(['getAvailableModels', 'constructor', 'missing'])(
    'refuses the tool %s for a regular user',
    async toolName => {
      expect(await runTool(toolName)).toEqual({ error: `Unknown tool: ${toolName}` });
    }
  );

  it('returns a failed tool as an error the model can read', async () => {
    vi.mocked(transactionService.findAll).mockRejectedValue(new Error('database is down'));

    expect(await runTool('getTransactions')).toEqual({ error: 'database is down' });
  });
});
