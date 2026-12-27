import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BackgroundSaveContext } from '@/components/features/transactions/backgroundSaveContext';
import CreateTransactionDialog from '@/components/features/transactions/CreateTransactionDialog';
import { API_ROUTES } from '@/constants/Routes';

const id = (n: number) => String(n).padStart(24, '0');
const ACCOUNT = id(1);
const CARD = id(2);
const CASH = id(3);
const FOOD = id(4);
const FUN = id(5);

const post = vi.fn();
const alertSuccess = vi.fn();
const alertError = vi.fn();
let accounts = [{ _id: ACCOUNT, name: 'Main', isPrimary: true }];

vi.mock('@/api/axios', () => ({
  default: { post: (url: string, body: unknown) => post(url, body) },
}));
vi.mock('@/providers/SnackbarProvider', () => ({ useSnackbar: () => ({ alertSuccess, alertError }) }));
vi.mock('@/providers/AuthProvider', () => ({
  useAuth: () => ({ user: { isPremium: true, displayCurrency: 'ILS' } }),
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key.replace('transactions:', ''), i18n: { language: 'en' } }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
}));
vi.mock('@/hooks/analytics/useFirstTransactionStartedTracking', () => ({
  useFirstTransactionStartedTracking: vi.fn(),
}));
vi.mock('@/hooks/common/useIsSmallScreen', () => ({ useIsSmallScreen: () => false }));
vi.mock('@/hooks/entities/useAccounts', () => ({
  useAccounts: () => ({ accounts, primaryAccount: accounts[0] }),
}));
vi.mock('@/hooks/entities/usePaymentMethods', () => ({
  usePaymentMethods: () => ({
    paymentMethods: [
      { _id: CARD, name: 'Card', type: 'Bank Transfer' },
      { _id: CASH, name: 'Cash', type: 'Cash' },
    ],
    primaryPaymentMethod: { _id: CARD },
  }),
}));
vi.mock('@/hooks/entities/useCategories', () => ({
  useCategories: () => ({
    categories: [
      { _id: FOOD, name: 'Food', type: 'Expense' },
      { _id: FUN, name: 'Fun', type: 'Expense' },
    ],
    isLoading: false,
  }),
}));
vi.mock('@/hooks/entities/useQuickChips', () => ({
  useQuickChips: () => ({
    chips: [
      { id: 'a', name: 'Groceries', amount: 197, categoryId: FOOD, paymentMethodId: CARD, isSeed: false },
      { id: 'b', name: 'Coffee', amount: 15, categoryId: FUN, paymentMethodId: CASH, isSeed: false },
    ],
    isLoading: false,
  }),
}));
vi.mock('@/pages/Transactions/components/Attachments/AttachmentsSection', () => ({
  default: () => <div>files</div>,
}));

// jsdom has no layout, so it lacks these two.
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
);
Element.prototype.scrollIntoView = vi.fn();

const closeDialog = vi.fn();

const renderDialog = (props: Partial<Parameters<typeof CreateTransactionDialog>[0]> = {}) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <CreateTransactionDialog isOpen closeDialog={closeDialog} {...props} />
      </LocalizationProvider>
    </QueryClientProvider>
  );

const amountInput = () => screen.getByLabelText('fields.amount') as HTMLInputElement;
const nameInput = () => screen.getByLabelText(/fields\.name/) as HTMLInputElement;
const typeAmount = (value: string) => {
  fireEvent.change(amountInput(), { target: { value } });
  fireEvent.blur(amountInput());
};
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const fillWithChip = (name: RegExp) => press(name);

beforeEach(() => {
  accounts = [{ _id: ACCOUNT, name: 'Main', isPrimary: true }];
  post.mockImplementation(async (url: string) => ({
    data: {
      data:
        url === API_ROUTES.TRANSACTIONS
          ? { transaction: { _id: id(9) }, accounts: [] }
          : { template: { _id: id(8) } },
    },
  }));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('quick chips', () => {
  it('keep an amount the user typed', () => {
    renderDialog();
    typeAmount('230');
    fillWithChip(/Coffee/);

    expect(amountInput().value).toBe('230');
    expect(nameInput().value).toBe('Coffee');
    expect(screen.queryByText('₪197')).toBeNull();
  });

  it('replace an amount that another chip filled', () => {
    renderDialog();
    fillWithChip(/Groceries/);
    fillWithChip(/Coffee/);

    expect(amountInput().value).toBe('15');
  });
});

describe('saving', () => {
  it('sends a one-time expense exactly as before and closes', async () => {
    renderDialog();
    fillWithChip(/Coffee/);
    press('buttons.create');

    await waitFor(() => expect(closeDialog).toHaveBeenCalledOnce());
    expect(post).toHaveBeenCalledExactlyOnceWith(API_ROUTES.TRANSACTIONS, {
      amount: 15,
      date: expect.any(String),
      type: 'Expense',
      belongToPreviousMonth: false,
      paymentMethodId: CASH,
      note: undefined,
      name: 'Coffee',
      categoryId: FUN,
      accountId: ACCOUNT,
    });
  });

  it('sends the number of payments for installments', async () => {
    renderDialog({ initialValues: { date: '2027-01-31' } });
    fillWithChip(/Coffee/);
    press('installments.button');
    press('installments.more');
    press('buttons.create');

    await waitFor(() => expect(post).toHaveBeenCalledOnce());
    expect(post.mock.calls[0]).toMatchObject([
      API_ROUTES.RECURRING_TEMPLATES_WITH_TRANSACTIONS,
      { frequency: 'Monthly', installmentCount: 4, endDate: '2027-04-30' },
    ]);
  });

  it('does not save an invalid number of payments and says why', async () => {
    renderDialog();
    fillWithChip(/Coffee/);
    press('installments.button');
    fireEvent.change(screen.getByRole('textbox', { name: 'installments.howMany' }), {
      target: { value: '1' },
    });
    press('buttons.create');

    expect(await screen.findByText('validation.installmentCountRange')).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });

  it('leaves the kind of a fixed expense undecided when it was not answered', async () => {
    renderDialog();
    fillWithChip(/Coffee/);
    press('fixed.button');
    press('buttons.create');

    await waitFor(() => expect(post).toHaveBeenCalledOnce());
    expect(post.mock.calls[0][1].kind).toBeUndefined();
  });
});

describe('saving in the background', () => {
  const saveInBackground = vi.fn();

  const renderInApp = () =>
    render(
      <BackgroundSaveContext.Provider value={saveInBackground}>
        <QueryClientProvider client={new QueryClient()}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <CreateTransactionDialog isOpen closeDialog={closeDialog} />
          </LocalizationProvider>
        </QueryClientProvider>
      </BackgroundSaveContext.Provider>
    );

  it('closes at once and hands a one-time expense over, once on a double tap', async () => {
    renderInApp();
    fillWithChip(/Coffee/);
    press('buttons.create');
    press('buttons.create');

    await waitFor(() => expect(closeDialog).toHaveBeenCalledOnce());
    expect(saveInBackground).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ name: 'Coffee', amount: 15 })
    );
    expect(post).not.toHaveBeenCalled();
  });

  it('waits for the server before closing a fixed expense', async () => {
    renderInApp();
    fillWithChip(/Coffee/);
    press('fixed.button');
    press('buttons.create');

    await waitFor(() => expect(closeDialog).toHaveBeenCalledOnce());
    expect(saveInBackground).not.toHaveBeenCalled();
    expect(post).toHaveBeenCalledOnce();
  });
});

describe('create and add another', () => {
  it('clears the entry, keeps the date and payment method, and stays open', async () => {
    renderDialog({ initialValues: { date: '2026-12-20' } });
    fillWithChip(/Coffee/);
    press('installments.button');
    press('actions.createAndAddAnother');

    await waitFor(() => expect(nameInput().value).toBe(''));
    expect(amountInput().value).toBe('');
    expect(screen.getByRole('button', { name: 'installments.button' }).getAttribute('aria-pressed')).toBe(
      'false'
    );
    expect(closeDialog).not.toHaveBeenCalled();

    fireEvent.change(nameInput(), { target: { value: 'Next' } });
    fillWithChip(/Groceries/);
    press('buttons.create');

    await waitFor(() => expect(post).toHaveBeenCalledTimes(2));
    expect(post.mock.calls[1][1].date).toBe('2026-12-20T00:00:00.000Z');
  });

  it('saves once on a fast double tap', async () => {
    renderDialog();
    fillWithChip(/Coffee/);
    press('actions.createAndAddAnother');
    press('actions.createAndAddAnother');

    await waitFor(() => expect(alertSuccess).toHaveBeenCalled());
    expect(post).toHaveBeenCalledOnce();
  });

  it('clears nothing when saving fails', async () => {
    post.mockRejectedValue(new Error('offline'));
    renderDialog();
    fillWithChip(/Coffee/);
    press('actions.createAndAddAnother');

    await waitFor(() => expect(alertError).toHaveBeenCalledWith('messages.createError'));
    expect(nameInput().value).toBe('Coffee');
    expect(amountInput().value).toBe('15');
  });
});

describe('the account field', () => {
  it('is hidden with one account and shown with several', () => {
    renderDialog();
    expect(screen.queryByLabelText(/fields\.account/)).toBeNull();
    cleanup();

    accounts = [...accounts, { _id: id(6), name: 'Joint', isPrimary: false }];
    renderDialog();
    expect(screen.getByLabelText(/fields\.account/)).toBeTruthy();
  });
});
