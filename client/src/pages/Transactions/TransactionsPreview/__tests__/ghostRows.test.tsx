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

  it('says it is planned, and what is still missing once part of it was paid', () => {
    const { unmount } = show();
    expect(screen.getByText('מתוכנן · עד סוף החודש')).toBeInTheDocument();
    expect(screen.getByText(/1,500/)).toBeInTheDocument();
    unmount();

    show({ actualAmount: 500, remainingAmount: 1000 });
    expect(screen.getByText(/מתוכנן · חסר 1,000/)).toBeInTheDocument();
  });

  it('opens the form when it is pressed', async () => {
    const { user } = show();
    await user.click(screen.getByText('מתוכנן · עד סוף החודש'));

    expect(openForm).toHaveBeenCalledWith(GHOST);
  });

  it('can be marked as paid from its menu, without opening the form', async () => {
    const { user } = show();
    await user.click(screen.getByRole('button', { name: 'פעולות נוספות' }));
    await user.click(screen.getByRole('menuitem', { name: 'סמן כשולם' }));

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
