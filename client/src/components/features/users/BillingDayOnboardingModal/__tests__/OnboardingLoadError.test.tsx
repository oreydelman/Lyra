import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import OnboardingLoadError from '@/components/features/users/BillingDayOnboardingModal/OnboardingLoadError';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('first-run load error', () => {
  it('explains the problem and offers retry and skip', async () => {
    const onRetry = vi.fn();
    const onSkip = vi.fn();
    const { user } = renderWithProviders(
      <OnboardingLoadError onRetry={onRetry} onSkip={onSkip} isRetrying={false} />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('לא הצלחנו לטעון את החשבון שלך');
    await user.click(screen.getByRole('button', { name: 'נסה שוב' }));
    await user.click(screen.getByRole('button', { name: 'דלג בינתיים' }));

    expect(onRetry).toHaveBeenCalledOnce();
    expect(onSkip).toHaveBeenCalledOnce();
  });

  it('disables retry while it runs', () => {
    renderWithProviders(<OnboardingLoadError onRetry={vi.fn()} onSkip={vi.fn()} isRetrying />);

    expect(screen.getAllByRole('button')[0]).toBeDisabled();
  });
});
