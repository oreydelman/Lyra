import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '@/api/axios';
import OnboardingShell from '@/components/features/users/BillingDayOnboardingModal/OnboardingShell';
import { useAccounts } from '@/hooks/entities/useAccounts';
import { useAuth } from '@/providers/AuthProvider';
import { renderWithProviders } from '@/test/renderWithProviders';
import { t } from '@/test/t';

vi.mock('@/api/axios', () => ({ default: { patch: vi.fn(), post: vi.fn(), get: vi.fn() } }));
vi.mock('@/hooks/entities/useAccounts', () => ({ useAccounts: vi.fn() }));
vi.mock('@/providers/AuthProvider', () => ({ useAuth: vi.fn() }));

const logout = vi.fn();
const updateUser = vi.fn();
const refetch = vi.fn();

const accountsState = (state: object) =>
  vi.mocked(useAccounts).mockReturnValue({
    primaryAccount: undefined,
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch,
    ...state,
  } as never);

describe('first-run steps', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      user: { _id: 'u1', hasCompletedOnboarding: false },
      updateUser,
      logout,
    } as never);
  });

  it('shows a skeleton with a way out while the account loads, never an empty window', async () => {
    accountsState({ isLoading: true });
    const { user } = renderWithProviders(<OnboardingShell />);

    expect(screen.getByRole('button', { name: t('user:onboarding.logout') })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: t('user:onboarding.logout') }));
    expect(logout).toHaveBeenCalled();
  });

  it('offers retry, skip and log out when the account fails to load', async () => {
    accountsState({ isError: true });
    const { user } = renderWithProviders(<OnboardingShell />);

    expect(screen.getByRole('alert')).toHaveTextContent(t('user:onboarding.loadError.title'));
    await user.click(screen.getByRole('button', { name: t('user:onboarding.loadError.retry') }));
    expect(refetch).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: t('user:onboarding.loadError.skip') }));
    expect(screen.getByRole('button', { name: t('user:deleteDialog.back') })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: t('user:onboarding.logout') })).toBeInTheDocument();
  });

  it('finishes only once the server saved it, and offers a retry when saving fails', async () => {
    accountsState({ isError: true });
    vi.mocked(api.patch)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ data: { _id: 'u1', hasCompletedOnboarding: true } } as never);
    const onDone = vi.fn();
    const { user } = renderWithProviders(<OnboardingShell onDone={onDone} />);

    await user.click(screen.getByRole('button', { name: t('user:onboarding.loadError.skip') }));
    await user.click(screen.getByRole('button', { name: t('user:onboardingModal.confirm') }));

    expect(await screen.findByText(t('user:onboarding.saveError'))).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
    expect(updateUser).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: t('user:onboarding.loadError.retry') }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(updateUser).toHaveBeenCalledWith(
      expect.objectContaining({ hasCompletedOnboarding: true })
    );
  });
});
