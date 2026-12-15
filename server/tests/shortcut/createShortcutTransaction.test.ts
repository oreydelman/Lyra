import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as accountRepository from '../../src/repositories/accountRepository';
import { resolveWorkspaceForCategory } from '../../src/services/shortcutService';
import { createShortcutTransaction } from '../../src/services/transactions/shortcutTransactionService';
import * as transactionService from '../../src/services/transactions/transactionService';
import { resolveWorkspaceForRequest } from '../../src/services/workspaceService';

vi.mock('../../src/repositories/accountRepository', () => ({ findPrimary: vi.fn() }));
vi.mock('../../src/services/shortcutService', () => ({ resolveWorkspaceForCategory: vi.fn() }));
vi.mock('../../src/services/workspaceService', () => ({ resolveWorkspaceForRequest: vi.fn() }));
vi.mock('../../src/services/transactions/transactionService', () => ({ create: vi.fn() }));

const USER_ID = 'user-1';
const payment = { amount: 45, merchant: 'am:pm', date: '2026-12-15T10:00:00Z' };

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(resolveWorkspaceForRequest).mockResolvedValue('active-workspace' as never);
  vi.mocked(resolveWorkspaceForCategory).mockResolvedValue('category-workspace');
  vi.mocked(accountRepository.findPrimary).mockResolvedValue({ _id: 'account-1' } as never);
});

describe('createShortcutTransaction', () => {
  it('saves an expense in the active workspace when there is no category', async () => {
    await createShortcutTransaction(USER_ID, payment);

    expect(transactionService.create).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'Expense', name: 'am:pm', amount: 45, accountId: 'account-1' }),
      USER_ID,
      'active-workspace'
    );
  });

  it("saves in the category's workspace when there is one", async () => {
    await createShortcutTransaction(USER_ID, { ...payment, categoryId: 'category-1' });

    expect(transactionService.create).toHaveBeenCalledWith(
      expect.objectContaining({ categoryId: 'category-1' }),
      USER_ID,
      'category-workspace'
    );
  });

  it('refuses when the workspace has no primary account', async () => {
    vi.mocked(accountRepository.findPrimary).mockResolvedValue(null);

    await expect(createShortcutTransaction(USER_ID, payment)).rejects.toMatchObject({
      statusCode: 400,
    });
    expect(transactionService.create).not.toHaveBeenCalled();
  });
});
