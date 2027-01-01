import { screen, within } from '@testing-library/react';
import dayjs from 'dayjs';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MoneyTimeline from '@/pages/Overview/MoneyTimeline';
import { renderWithProviders } from '@/test/renderWithProviders';
import { CashTimelineDto, CashTimelineEntryDto } from '@/types/CashTimeline';
import { TransactionDto } from '@/types/Transaction';
import { MAX_TIMELINE_MONTHS } from '@/utils/entities/cashTimeline';

const answer = vi.hoisted(() => ({
  timeline: undefined as unknown,
  isError: false,
  isFetching: false,
  refetch: vi.fn(),
}));
const account = vi.hoisted(() => ({ _id: 'main', overdraftLimit: null as number | null }));

vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/hooks/entities/useCategories', () => ({ useCategories: () => ({ categories: [] }) }));
vi.mock('@/hooks/entities/useCashTimeline', () => ({ useCashTimeline: () => answer }));
vi.mock('@/pages/Overview/OverviewFiltersProvider', () => ({
  useOverviewFilters: () => ({ date: dayjs('2026-12-31'), account }),
}));
vi.mock('@/pages/Transactions/components/EditTransactionDialog', () => ({
  default: ({ transaction }: { transaction: TransactionDto }) => (
    <div role="dialog">{`edit ${transaction._id}`}</div>
  ),
}));
vi.mock('@/components/features/transactions/CreateTransactionDialog', () => ({
  default: ({ initialValues }: { initialValues: object }) => (
    <div role="dialog">{JSON.stringify(initialValues)}</div>
  ),
}));

const planned = (name: string, date: string, amount: number, balance: number) =>
  ({
    kind: 'transaction',
    id: name,
    date,
    amount,
    balance,
    isOverdue: false,
    transaction: {
      _id: name,
      name,
      amount: Math.abs(amount),
      type: amount > 0 ? 'Income' : 'Expense',
    },
  }) as CashTimelineEntryDto;

const visaBill = {
  kind: 'cardBill',
  id: 'visa-bill',
  date: '2027-01-10',
  amount: -900,
  balance: -700,
  budgetMonth: '2026-12',
  card: { id: 'visa', name: 'ויזה', type: 'Credit Card', lastFourDigits: '4821' },
  purchases: { amount: -500, count: 3 },
  recurring: { amount: -150, count: 1 },
  unspentBudget: {
    amount: 250,
    categories: [{ categoryId: 'food', name: 'אוכל', amount: 250 }],
  },
} as CashTimelineEntryDto;

const TIMELINE: CashTimelineDto = {
  today: '2026-12-31',
  currentBalance: 5000,
  entries: [
    planned('שכר דירה', '2027-01-01', -4800, 200),
    visaBill,
    planned('משכורת', '2027-01-10', 9000, 8300),
    planned('ארנונה', '2027-02-02', -780, 7520),
  ],
};

const showTimeline = (monthCount = 2) => {
  const showMoreMonths = vi.fn();
  const view = renderWithProviders(
    <MemoryRouter>
      <MoneyTimeline monthCount={monthCount} showMoreMonths={showMoreMonths} />
    </MemoryRouter>
  );

  return { ...view, showMoreMonths };
};

const rowOf = (name: string | RegExp) => screen.getByRole('button', { name });

describe('the timeline', () => {
  beforeEach(() => {
    Object.assign(answer, { timeline: TIMELINE, isError: false, isFetching: false });
    answer.refetch.mockClear();
    account.overdraftLimit = null;
  });

  it('starts with the balance now and says what is left after each row', () => {
    showTimeline();

    expect(screen.getByText('היתרה עכשיו')).toBeInTheDocument();
    expect(rowOf(/שכר דירה/)).toHaveTextContent(/4,800.*היתרה אחרי.*200/);
    expect(rowOf(/משכורת/)).toHaveTextContent(/9,000.*היתרה אחרי.*8,300/);
  });

  it('names the lowest point and its day', () => {
    showTimeline();

    expect(screen.getByText(/הנקודה הנמוכה/)).toHaveTextContent(/700.*ב-10 בינואר/);
  });

  it('says when the balance is below zero, and when it passes the overdraft limit', () => {
    const { unmount } = showTimeline();
    expect(rowOf(/ויזה/)).toHaveTextContent('במינוס');
    expect(rowOf(/משכורת/)).not.toHaveTextContent('במינוס');
    unmount();

    account.overdraftLimit = 500;
    showTimeline();
    expect(rowOf(/ויזה/)).toHaveTextContent('מעבר למסגרת');
  });

  it('opens a card bill in place, with what it is made of and a link to the purchases', async () => {
    const { user } = showTimeline();
    expect(screen.queryByText('נשאר בתקציבים')).not.toBeInTheDocument();

    await user.click(rowOf(/ויזה •4821.*הערכה/));

    const lineOf = (label: string) => screen.getByText(label).parentElement;
    expect(lineOf('כבר נקנה · 3 רכישות')).toHaveTextContent(/[^-\d]500/);
    expect(lineOf('קבוע ותשלומים')).toHaveTextContent(/[^-\d]150/);
    expect(lineOf('נשאר בתקציבים')).toHaveTextContent(/[^-\d]250/);
    expect(screen.getByText(/אוכל/)).toHaveTextContent('250');
    expect(screen.getByRole('link', { name: /לרכישות בכרטיס/ })).toHaveAttribute(
      'href',
      '/transactions?paymentMethodIds=visa&month=2026-12'
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens anything else in its own window', async () => {
    const { user } = showTimeline();

    await user.click(rowOf(/שכר דירה/));

    expect(screen.getByRole('dialog')).toHaveTextContent('edit שכר דירה');
  });

  it('shows two more months at a time, up to the last one', async () => {
    const { user, showMoreMonths, unmount } = showTimeline();
    expect(screen.queryByText('ארנונה')).not.toBeInTheDocument();

    await user.click(rowOf('הצגת פברואר ומרץ'));
    expect(showMoreMonths).toHaveBeenCalledTimes(1);
    unmount();

    showTimeline(MAX_TIMELINE_MONTHS);
    expect(rowOf(/ארנונה/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^הצגת/ })).not.toBeInTheDocument();
  });

  it('offers another try when it fails to load', async () => {
    Object.assign(answer, { timeline: undefined, isError: true });
    const { user } = showTimeline();

    expect(screen.getByText('לא הצלחנו לטעון את ציר הזמן')).toBeInTheDocument();
    await user.click(screen.getByRole('button'));

    expect(answer.refetch).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['הוספת משכורת', { type: 'Income', name: 'משכורת', recurrence: 'Monthly' }],
    ['הוספת חיוב קבוע', { type: 'Expense', name: '', recurrence: 'Monthly' }],
  ])('with nothing ahead, "%s" opens the form filled in', async (button, values) => {
    answer.timeline = { ...TIMELINE, entries: [] };
    const { user } = showTimeline();

    await user.click(screen.getByRole('button', { name: button }));

    const form = within(screen.getByRole('dialog')).getByText(/recurrence/);
    expect(JSON.parse(form.textContent!)).toMatchObject(values);
  });
});
