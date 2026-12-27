import { screen } from '@testing-library/react';
import { Outlet } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AppRoutes from '@/routes/AppRoutes';
import { renderWithProviders } from '@/test/renderWithProviders';

const auth = vi.hoisted(() => ({
  user: null as null | { _id: string },
  isLoadingUser: false,
}));

vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => auth }));
vi.mock('@/pages/Home', () => ({ default: () => <p>home page</p> }));
vi.mock('@/pages/Overview', () => ({ default: () => <p>overview</p> }));
vi.mock('@/pages/Overview/opening/useStartOpening', () => ({ useStartOpening: () => {} }));
vi.mock('@/components/shared/layout/PublicLayout', () => ({ default: () => <Outlet /> }));
vi.mock('@/components/shared/layout/AuthenticatedShell', () => ({ default: () => <Outlet /> }));
vi.mock('@/components/shared/layout/AuthenticatedLayout', () => ({ default: () => <Outlet /> }));

const openHomeAddress = () => {
  window.history.pushState({}, '', '/');
  renderWithProviders(<AppRoutes />);
};

describe('the home address', () => {
  beforeEach(() => {
    auth.user = null;
  });

  it('opens the overview for a signed in person in a regular browser tab', () => {
    auth.user = { _id: 'u1' };
    openHomeAddress();

    expect(screen.getByText('overview')).toBeVisible();
    expect(window.location.pathname).toBe('/overview');
  });

  it('shows the home page to a visitor who is not signed in', () => {
    openHomeAddress();

    expect(screen.getByText('home page')).toBeVisible();
    expect(window.location.pathname).toBe('/');
  });
});
