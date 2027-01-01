import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';

import api from '@/api/axios';
import { useGhostQuickContribute } from '@/pages/Transactions/TransactionsPreview/useGhostQuickContribute';
import type { GhostContributionDto } from '@/types/Goal';

vi.mock('@/api/axios', () => ({ default: { post: vi.fn() } }));
vi.mock('@/providers/SnackbarProvider', () => ({ useSnackbar: () => ({ alertError: vi.fn() }) }));
vi.mock('@/hooks/entities/useAccounts', () => ({
  useAccounts: () => ({ accounts: [], primaryAccount: { _id: 'bank' } }),
}));
vi.mock('@/hooks/entities/usePaymentMethods', () => ({
  usePaymentMethods: () => ({
    paymentMethods: [
      { _id: 'card', type: 'Credit Card', isPrimary: true },
      { _id: 'cash', type: 'Cash', isPrimary: false },
      { _id: 'transfer', type: 'Bank Transfer', isPrimary: false },
    ],
  }),
}));

const GHOST: GhostContributionDto = {
  goalId: 'morocco',
  goalName: 'טיול למרוקו',
  goalIcon: 'Flight',
  categoryId: 'trip',
  plannedAmount: 1500,
  actualAmount: 500,
  remainingAmount: 1000,
  satisfied: false,
};

const wrapper = ({ children }: PropsWithChildren) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

beforeEach(() => {
  vi.mocked(api.post).mockReset();
  vi.mocked(api.post).mockResolvedValue({ data: { data: { transaction: { _id: 'saved' } } } });
});

it('leaves the bank account and not the card, so it shows in this month', async () => {
  const { result } = renderHook(() => useGhostQuickContribute(), { wrapper });

  await act(() => result.current.contribute(GHOST));

  expect(vi.mocked(api.post).mock.calls[0][1]).toMatchObject({ paymentMethodId: 'transfer' });
  expect(result.current.defaultPaymentMethodId).toBe('transfer');
});

it('saves a payment once when its button is pressed twice', async () => {
  const { result } = renderHook(() => useGhostQuickContribute(), { wrapper });

  await act(async () => {
    await Promise.all([result.current.contribute(GHOST), result.current.contribute(GHOST)]);
  });

  await waitFor(() => expect(result.current.pending?.transactionId).toBe('saved'));
  expect(vi.mocked(api.post).mock.calls.map(([, body]) => body)).toEqual([
    expect.objectContaining({ amount: 1000, categoryId: 'trip' }),
  ]);
});
