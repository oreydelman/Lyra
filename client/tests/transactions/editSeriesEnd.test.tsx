import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useController } from 'react-hook-form';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import EditTransactionDialog from '@/pages/Transactions/components/EditTransactionDialog';
import { ExpandedTransactionDto } from '@/types/Transaction';

const id = (n: number) => String(n).padStart(24, '0');
const ACCOUNT = id(1);
const CARD = id(2);
const FOOD = id(4);
const TEMPLATE = id(7);

const put = vi.fn();
const get = vi.fn();
const alertSuccess = vi.fn();
const closeDialog = vi.fn();
const account = { _id: ACCOUNT, name: 'Main', isPrimary: true };

vi.mock('@/api/axios', () => ({
  default: {
    get: (url: string) => get(url),
    put: (url: string, body: unknown) => put(url, body),
  },
}));
vi.mock('@/providers/SnackbarProvider', () => ({
  useSnackbar: () => ({ alertSuccess, alertError: vi.fn() }),
}));
vi.mock('@/providers/AuthProvider', () => ({
  useAuth: () => ({ user: { isPremium: false, displayCurrency: 'ILS' } }),
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
}));
vi.mock('@/hooks/common/useIsSmallScreen', () => ({ useIsSmallScreen: () => false }));
vi.mock('@/hooks/entities/useAccounts', () => ({
  useAccounts: () => ({ accounts: [account], primaryAccount: account }),
}));
vi.mock('@/hooks/entities/usePaymentMethods', () => ({
  usePaymentMethods: () => ({
    paymentMethods: [{ _id: CARD, name: 'Card', type: 'Bank Transfer' }],
    primaryPaymentMethod: { _id: CARD },
  }),
}));
vi.mock('@/hooks/entities/useCategories', () => ({
  useCategories: () => ({
    categories: [{ _id: FOOD, name: 'Food', type: 'Expense' }],
    isLoading: false,
  }),
}));
vi.mock('@/pages/Transactions/components/Attachments/AttachmentsSection', () => ({
  default: () => <div>files</div>,
}));
// The calendar itself is the one the add form uses; here only the chosen day matters.
vi.mock('@/pages/Transactions/components/TransactionForm/EndDateField', () => {
  const FakeEndDateField = () => {
    const { field } = useController({ name: 'endDate' });

    return (
      <button type="button" onClick={() => field.onChange('2028-10-31')}>
        until {field.value ?? 'forever'}
      </button>
    );
  };

  return { default: FakeEndDateField };
});

vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
);

const transaction = {
  _id: `virtual-${TEMPLATE}-2027-0`,
  isVirtual: true,
  templateId: TEMPLATE,
  occurrenceMonth: '2027-01',
  name: 'Loan',
  amount: 744,
  date: '2027-01-10T00:00:00.000Z',
  type: 'Expense',
  belongToPreviousMonth: false,
  paymentMethod: { _id: CARD, name: 'Card' },
  category: { _id: FOOD, name: 'Food' },
  account,
} as unknown as ExpandedTransactionDto;

const openDialog = async (template: Record<string, unknown> = {}) => {
  get.mockResolvedValue({
    data: {
      success: true,
      data: { _id: TEMPLATE, isActive: true, endDate: '2027-10-31T00:00:00.000Z', ...template },
    },
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <EditTransactionDialog isOpen closeDialog={closeDialog} transaction={transaction} />
      </LocalizationProvider>
    </QueryClientProvider>
  );
};

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const putCalls = () => put.mock.calls.map(([url, body]) => [url.split('/').pop(), body]);

beforeEach(() => {
  put.mockResolvedValue({ data: { data: { newTemplate: { _id: id(8) } } } });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('the end date in the edit form', () => {
  it('shows when the series ends and saves a new end without asking which payments', async () => {
    await openDialog();
    fireEvent.click(await screen.findByRole('button', { name: 'until 2027-10-31' }));
    press('buttons.update');

    await waitFor(() => expect(closeDialog).toHaveBeenCalled());
    expect(putCalls()).toEqual([['end-date', { endDate: '2028-10-31' }]]);
    expect(screen.queryByText('editRecurring.title')).toBeNull();
  });

  it('saves the end first and then the rest when something else changed too', async () => {
    await openDialog();
    fireEvent.click(await screen.findByRole('button', { name: 'until 2027-10-31' }));
    const amount = screen.getByLabelText('fields.amount');
    fireEvent.change(amount, { target: { value: '744.46' } });
    fireEvent.blur(amount);
    press('buttons.update');
    fireEvent.click(await screen.findByText('editRecurring.thisAndFuture'));

    await waitFor(() => expect(putCalls()).toHaveLength(2));
    expect(putCalls()[0]).toEqual(['end-date', { endDate: '2028-10-31' }]);
    expect(putCalls()[1]).toMatchObject(['split', { amount: 744.46 }]);
  });

  it('leaves the end alone when only a payment changed', async () => {
    await openDialog();
    await screen.findByRole('button', { name: 'until 2027-10-31' });
    press('buttons.update');
    fireEvent.click(await screen.findByText('editRecurring.thisAndFuture'));

    await waitFor(() => expect(putCalls()).toHaveLength(1));
    expect(putCalls()[0][0]).toBe('split');
  });

  it('points to the continuation of a series that was changed', async () => {
    await openDialog({ continuedFrom: '2027-11-01T00:00:00.000Z' });

    expect(await screen.findByText('seriesEnd.continues')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /until/ })).toBeNull();
  });

  it('is not offered for installments', async () => {
    await openDialog({ installmentCount: 6 });
    await waitFor(() => expect(get).toHaveBeenCalled());

    expect(screen.queryByRole('button', { name: /until/ })).toBeNull();
  });
});
