import { TransactionFormValues } from '@lyra/shared';
import { screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useSavedMessage } from '@/components/features/transactions/useSavedMessage';
import { fetchApi } from '@/hooks/common/useFetch';
import { renderWithProviders } from '@/test/renderWithProviders';
import { t } from '@/test/t';

const SUPER = { _id: 'super', name: 'סופר', type: 'Expense', icon: 'Category', color: '#9ca3af' };
const GIFTS = { ...SUPER, _id: 'gifts', name: 'מתנות' };

vi.mock('@/hooks/common/useFetch', async importOriginal => ({
  ...(await importOriginal<object>()),
  fetchApi: vi.fn(),
}));
vi.mock('@/hooks/entities/useCategories', () => ({
  useCategories: () => ({ categories: [SUPER, GIFTS] }),
}));
vi.mock('@/hooks/entities/usePaymentMethods', () => ({
  usePaymentMethods: () => ({
    paymentMethods: [{ _id: 'card', type: 'Credit Card', billingDay: 10 }],
  }),
}));
vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => ({ user: null }) }));

const spentBy = (amounts: number[]) =>
  amounts.map(amount => ({ type: 'Expense', amount, category: SUPER }));

const answerWith = (limit: number, amounts: number[]) =>
  vi.mocked(fetchApi).mockImplementation(async url => ({
    success: true,
    data: url.includes('budgets')
      ? [{ categoryId: 'super', limit, year: 2026, month: 12 }]
      : { data: spentBy(amounts) },
  }));

const SaveButton = ({ values }: { values: Partial<TransactionFormValues> }) => {
  const prepareSavedMessage = useSavedMessage();

  return (
    <button
      onClick={() =>
        prepareSavedMessage({
          type: 'Expense',
          category: 'super',
          amount: 55,
          date: '2026-12-20',
          ...values,
        } as TransactionFormValues)()
      }
    >
      save
    </button>
  );
};

const save = async (values: Partial<TransactionFormValues> = {}) => {
  const { user } = renderWithProviders(<SaveButton values={values} />);
  await user.click(screen.getByRole('button', { name: 'save' }));
};

const requestedUrls = () => vi.mocked(fetchApi).mock.calls.map(([url]) => url);

describe('the message after saving a transaction', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-20T10:00:00') });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.mocked(fetchApi).mockReset();
  });

  it('shows what is left of the budget', async () => {
    answerWith(600, [300, 55]);

    await save();

    const toast = await screen.findByRole('status');
    await waitFor(() => expect(toast).toHaveTextContent('245'));
    expect(toast).toHaveTextContent('סופר');
    expect(toast).toHaveTextContent(t('transactions:messages.createSuccess'));
  });

  it('only says that it was saved when the category has no budget', async () => {
    answerWith(600, []);

    await save({ category: 'gifts' });

    expect(await screen.findByRole('status')).toHaveTextContent(
      t('transactions:messages.createSuccess')
    );
    expect(requestedUrls()).toHaveLength(1);
  });

  it('asks for no budget after an income', async () => {
    await save({ type: 'Income' });

    expect(await screen.findByRole('status')).toBeInTheDocument();
    expect(fetchApi).not.toHaveBeenCalled();
  });

  it('counts a card expense before the billing day in the month before, and names it', async () => {
    answerWith(600, [55]);

    await save({ paymentMethod: 'card', date: '2026-12-05' });

    expect(await screen.findByRole('status')).toHaveTextContent('סופר · תקציב נובמבר');
    expect(requestedUrls()[0]).toContain('month=11');
  });

  it('still says that it was saved when the budget cannot be loaded', async () => {
    vi.mocked(fetchApi).mockRejectedValue(new Error('offline'));

    await save();

    expect(await screen.findByRole('status')).toHaveTextContent(
      t('transactions:messages.createSuccess')
    );
  });
});
