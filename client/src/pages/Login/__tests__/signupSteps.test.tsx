import { screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as api from '@/api/passwordAuth';
import { API_ROUTES, ROUTES } from '@/constants/Routes';
import LoginPage from '@/pages/Login';
import { renderWithProviders } from '@/test/renderWithProviders';
import { t } from '@/test/t';

const auth = vi.hoisted(() => ({
  user: null as null | { _id: string },
  isLoadingUser: false,
  loginWithGoogle: vi.fn(),
  startSession: vi.fn(),
}));
const post = vi.hoisted(() => vi.fn());

vi.mock('@/api/axios', () => ({ default: { post } }));
vi.mock('@/api/passwordAuth');
vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => auth }));
vi.mock('@react-oauth/google', () => ({
  GoogleLogin: ({ click_listener }: { click_listener: () => void }) => (
    <button type="button" onClick={click_listener}>
      Google
    </button>
  ),
}));
vi.mock('@/pages/Login/AuthSplitLayout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const renderAt = (address: string) =>
  renderWithProviders(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path={ROUTES.LOGIN_URL} element={<LoginPage />} />
        <Route path={ROUTES.SIGNUP_URL} element={<LoginPage />} />
        <Route path="*" element={null} />
      </Routes>
    </MemoryRouter>
  );

const countedSteps = () =>
  post.mock.calls
    .filter(([url]) => url === API_ROUTES.PUBLIC_SIGNUP_STEPS)
    .map(([, body]) => body.step);

const signInByEmail = async (
  user: ReturnType<typeof renderAt>['user'],
  account: { showTerms: boolean; analyticsConsent: string }
) => {
  vi.mocked(api.loginWithPassword).mockResolvedValue({
    status: 'signed_in',
    token: 't',
    user: { _id: 'u1', email: 'dana@example.com', ...account } as never,
    showTerms: account.showTerms,
  });
  await user.type(screen.getByLabelText(t('login:fields.email')), 'dana@example.com');
  await user.type(screen.getByLabelText(t('login:fields.password')), 'Right-Pass-1');
  await user.click(screen.getByRole('button', { name: t('login:signin.submit') }));
  await waitFor(() => expect(auth.startSession).toHaveBeenCalled());
};

describe('counting how far a visitor gets in signing up', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    post.mockResolvedValue({});
    auth.user = null;
    auth.isLoadingUser = false;
  });

  it('counts each step once with where the visitor came from, and nothing they typed', async () => {
    vi.mocked(api.startSignup).mockResolvedValue({ resendInSeconds: 60 } as never);
    const { user } = renderAt(`${ROUTES.SIGNUP_URL}?from=blog&via=facebook`);

    await user.click(screen.getByRole('button', { name: 'Google' }));
    await user.click(screen.getByRole('button', { name: 'Google' }));
    await user.click(screen.getByRole('button', { name: t('login:start.signup.email') }));
    await user.type(screen.getByLabelText(t('login:fields.email')), 'dana@example.com');
    await user.type(screen.getByLabelText(t('login:fields.password')), 'Right-Pass-1');
    await user.click(screen.getByRole('button', { name: t('login:signup.submit') }));

    await waitFor(() =>
      expect(countedSteps()).toEqual([
        'signup_viewed',
        'google_chosen',
        'email_chosen',
        'code_sent',
      ])
    );
    expect(post).toHaveBeenLastCalledWith(API_ROUTES.PUBLIC_SIGNUP_STEPS, {
      step: 'code_sent',
      source: 'blog',
      channel: 'facebook',
    });
  });

  it('knows a visitor who came from an invitation', () => {
    renderAt(`${ROUTES.SIGNUP_URL}?next=%2Finvitations%2Fabc`);

    expect(post).toHaveBeenCalledWith(
      API_ROUTES.PUBLIC_SIGNUP_STEPS,
      expect.objectContaining({ step: 'signup_viewed', source: 'invitation' })
    );
  });

  it('counts nothing while a signed in user is still loading', () => {
    auth.isLoadingUser = true;
    renderAt(ROUTES.LOGIN_URL);

    expect(post).not.toHaveBeenCalled();
  });

  it.each([
    ['a new account', { showTerms: true, analyticsConsent: 'pending' }, ['signed_up']],
    ['a returning user', { showTerms: false, analyticsConsent: 'accepted' }, ['logged_in']],
    ['a user who refused tracking', { showTerms: false, analyticsConsent: 'rejected' }, []],
  ])('after %s signs in, counts %o as %o', async (_who, account, expected) => {
    const { user } = renderAt(`${ROUTES.LOGIN_URL}?flow=signin`);

    await signInByEmail(user, account);

    expect(countedSteps()).toEqual(expected);
  });
});
