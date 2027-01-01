import { screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import GhostTransactionCard from '@/pages/Transactions/TransactionsPreview/GhostTransactionCard';
import GhostTransactionRow from '@/pages/Transactions/TransactionsPreview/GhostTransactionRow';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { GhostContributionDto } from '@/types/Goal';

vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/hooks/entities/useCategories', () => ({
  useCategories: () => ({ categories: [{ _id: 'trip', color: '#0ea5e9' }] }),
}));

const GHOST: GhostContributionDto = {
  goalId: 'morocco',
  goalName: 'טיול למרוקו',
  goalIcon: 'Flight',
  categoryId: 'trip',
  plannedAmount: 1500.4,
  actualAmount: 0,
  remainingAmount: 1500.4,
  satisfied: false,
};

const openForm = vi.fn();
const markAsPaid = vi.fn();

const LOOKS = [
  [
    'row',
    (ghost: GhostContributionDto) => (
      <GhostTransactionRow
        ghost={ghost}
        hasMultipleAccounts
        onLogContribution={markAsPaid}
        onOpenDialog={openForm}
      />
    ),
  ],
  [
    'card',
    (ghost: GhostContributionDto) => (
      <GhostTransactionCard
        ghost={ghost}
        onLogContribution={markAsPaid}
        onOpenDialog={openForm}
      />
    ),
  ],
] as const;

describe.each(LOOKS)('a planned goal payment shown as a %s', (_look, renderGhost) => {
  const show = (ghost: Partial<GhostContributionDto> = {}) =>
    renderWithProviders(
      <MemoryRouter>
        <Routes>
          <Route path="/" element={renderGhost({ ...GHOST, ...ghost })} />
          <Route path="/goals/morocco" element={<p>goal page</p>} />
        </Routes>
      </MemoryRouter>
    );

  beforeEach(() => {
    openForm.mockClear();
    markAsPaid.mockClear();
  });

  it('shows what is still to set aside, which is less once part of it was paid', () => {
    const { unmount } = show();
    expect(screen.getByText(/עד סוף החודש/)).toBeInTheDocument();
    expect(screen.getByText(/^\D*1,500\D*$/)).toBeInTheDocument();
    unmount();

    show({ actualAmount: 500, remainingAmount: 1000.4 });
    expect(screen.getByText(/^\D*1,000\D*$/)).toBeInTheDocument();
  });

  it('opens the form when it is pressed', async () => {
    const { user } = show();
    await user.click(screen.getByText(/עד סוף החודש/));

    expect(openForm).toHaveBeenCalledWith(GHOST);
  });

  it('is marked as set aside by its button, without opening the form', async () => {
    const { user } = show();
    await user.click(screen.getByRole('button', { name: 'הפרשתי' }));

    expect(markAsPaid).toHaveBeenCalledWith(GHOST);
    expect(openForm).not.toHaveBeenCalled();
  });

  it('leads to its goal from its menu', async () => {
    const { user } = show();
    await user.click(screen.getByRole('button', { name: 'פעולות נוספות' }));
    await user.click(screen.getByRole('menuitem', { name: 'פתח את היעד' }));

    expect(screen.getByText('goal page')).toBeInTheDocument();
    expect(openForm).not.toHaveBeenCalled();
  });
});
