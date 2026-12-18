import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ConsentBanner from '@/components/features/consent/ConsentBanner';
import { useAuth } from '@/providers/AuthProvider';
import { renderWithProviders } from '@/test/renderWithProviders';

vi.mock('@/providers/AuthProvider', () => ({ useAuth: vi.fn() }));

const renderFor = (user: object) => {
  vi.mocked(useAuth).mockReturnValue({ user, updateUser: vi.fn() } as never);

  return renderWithProviders(<ConsentBanner />);
};

describe('analytics consent', () => {
  beforeEach(() => vi.resetAllMocks());

  it('waits until first run is finished', () => {
    const { container } = renderFor({ analyticsConsent: 'pending', hasCompletedOnboarding: false });

    expect(container).toBeEmptyDOMElement();
  });

  it('is not asked again once answered', () => {
    const { container } = renderFor({ analyticsConsent: 'accepted', hasCompletedOnboarding: true });

    expect(container).toBeEmptyDOMElement();
  });

  it('asks after first run, with both answers', () => {
    renderFor({ analyticsConsent: 'pending', hasCompletedOnboarding: true });

    expect(screen.getAllByRole('button').length).toBeGreaterThanOrEqual(2);
  });
});
