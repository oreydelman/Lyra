import { screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as api from '@/api/passwordAuth';
import { ROUTES } from '@/constants/Routes';
import LandingAccountButtons from '@/pages/Home/LandingAccountButtons';
import InvitationGuestState from '@/pages/Invitation/states/InvitationGuestState';
import LoginPage from '@/pages/Login';
import { apiError } from '@/pages/Login/email/__tests__/flowHarness';
import { renderWithProviders } from '@/test/renderWithProviders';
import { t } from '@/test/t';
import { InvitationPublicView } from '@/types/Workspace';
import { buildAuthUrl } from '@/utils/authUrls';

const auth = vi.hoisted(() => ({
  user: null as null | { _id: string },
  loginWithGoogle: vi.fn(),
  startSession: vi.fn(),
}));

const countYearWrapSignIn = vi.hoisted(() => vi.fn());
const post = vi.hoisted(() => vi.fn());

vi.mock('@/hooks/analytics/usePublicWrapCounter', () => ({ countYearWrapSignIn }));
vi.mock('@/api/passwordAuth');
vi.mock('@/api/axios', () => ({ default: { post } }));
vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => auth }));
vi.mock('@react-oauth/google', () => ({
  GoogleLogin: ({ text }: { text: string }) => <button type="button">{text}</button>,
}));
vi.mock('@/pages/Login/AuthSplitLayout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const EMAIL = 'or@example.com';

const Address = () => {
  const { pathname, search } = useLocation();

  return <output data-testid="address">{pathname + search}</output>;
};

const renderAt = (address: string) =>
  renderWithProviders(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path={ROUTES.LOGIN_URL} element={<LoginPage />} />
        <Route path={ROUTES.SIGNUP_URL} element={<LoginPage />} />
        <Route path="*" element={null} />
      </Routes>
      <Address />
    </MemoryRouter>
  );

const renderLandingButtons = (path: string) =>
  renderWithProviders(
    <MemoryRouter initialEntries={[path]}>
      <LandingAccountButtons />
    </MemoryRouter>
  );

const address = () => screen.getByTestId('address').textContent;
const emailField = () => screen.getByLabelText(t('login:fields.email'));

const failSignIn = async (user: ReturnType<typeof renderAt>['user']) => {
  await user.type(emailField(), EMAIL);
  await user.type(screen.getByLabelText(t('login:fields.password')), 'Wrong-Pass-1');
  await user.click(screen.getByRole('button', { name: t('login:signin.submit') }));

  return screen.findByRole('alert');
};

describe('sign up and sign in entrances', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    post.mockResolvedValue({});
    auth.user = null;
  });

  it('gives each address its own wording and Google button', () => {
    renderAt(ROUTES.SIGNUP_URL);

    expect(screen.getByRole('heading', { name: t('login:start.signup.title') })).toBeVisible();
    expect(screen.getByRole('button', { name: 'signup_with' })).toBeVisible();
  });

  it('switches to sign in and keeps the destination', async () => {
    const { user } = renderAt(`${ROUTES.SIGNUP_URL}?next=%2Ftools`);

    await user.click(screen.getByRole('button', { name: t('login:start.signup.switchLink') }));

    expect(address()).toBe(`${ROUTES.LOGIN_URL}?next=%2Ftools`);
    expect(screen.getByRole('button', { name: 'signin_with' })).toBeVisible();
  });

  it('keeps the typed email from sign in to sign up and back', async () => {
    const { user } = renderAt(`${ROUTES.LOGIN_URL}?flow=signin`);
    await user.type(emailField(), EMAIL);

    await user.click(screen.getByRole('button', { name: t('login:signin.signUp') }));

    expect(address()).toContain(ROUTES.SIGNUP_URL);
    expect(emailField()).toHaveValue(EMAIL);

    await user.click(screen.getByRole('button', { name: t('login:signup.signIn') }));

    expect(emailField()).toHaveValue(EMAIL);
  });

  it.each([
    ['signin.signUp', ROUTES.SIGNUP_URL],
    ['signin.forgot', ROUTES.LOGIN_URL],
  ])('after a failed sign in, %s keeps the email', async (actionKey, path) => {
    vi.mocked(api.loginWithPassword).mockRejectedValue(apiError(401, 'INVALID_CREDENTIALS'));
    const { user } = renderAt(`${ROUTES.LOGIN_URL}?flow=signin`);
    await failSignIn(user);

    await user.click(screen.getByRole('button', { name: t(`login:${actionKey}`) }));

    expect(address()).toContain(path);
    expect(emailField()).toHaveValue(EMAIL);
  });

  it.each([
    ['wrong password', undefined],
    ['unknown email', { reason: 'no_account' }],
    ['Google only account', { reason: 'google_only' }],
  ])('shows the same message for a %s', async (_case, details) => {
    vi.mocked(api.loginWithPassword).mockRejectedValue(
      apiError(401, 'INVALID_CREDENTIALS', details)
    );
    const { user } = renderAt(`${ROUTES.LOGIN_URL}?flow=signin`);

    const alert = await failSignIn(user);

    expect(alert).toHaveTextContent(t('login:signin.invalid'));
  });

  it.each([
    ['joinCta', ROUTES.SIGNUP_URL],
    ['signIn', ROUTES.LOGIN_URL],
  ])('an invitation %s remembers where to return', async (actionKey, path) => {
    const invitation = {
      inviterName: 'Dana',
      workspaceName: 'Home',
      invitedEmail: EMAIL,
    } as InvitationPublicView;
    const { user } = renderWithProviders(
      <MemoryRouter initialEntries={['/invitations/abc']}>
        <InvitationGuestState invitation={invitation} returnTo="/invitations/abc" />
        <Address />
      </MemoryRouter>
    );

    await user.click(
      screen.getByRole('button', { name: t(`user:sharedHousehold.landing.guest.${actionKey}`) })
    );

    expect(address()).toBe(`${path}?next=%2Finvitations%2Fabc`);
  });

  it('sends the home page buttons to sign up and sign in', () => {
    renderLandingButtons('/');

    expect(screen.getByRole('link', { name: t('home:navLogin') })).toHaveAttribute(
      'href',
      `${ROUTES.LOGIN_URL}?from=home`
    );
  });

  it.each([
    ['the yearly wrap page', '?from=year-wrap', 1],
    ['anywhere else', '', 0],
  ])('counts a sign in that started from %s', async (_place, search, times) => {
    vi.mocked(api.loginWithPassword).mockResolvedValue({
      status: 'signed_in',
      token: 't',
      user: { _id: 'u1', email: EMAIL } as never,
      showTerms: false,
    });
    const { user } = renderAt(`${ROUTES.SIGNUP_URL}${search}`);

    await user.click(screen.getByRole('button', { name: t('login:start.signup.switchLink') }));
    await user.click(screen.getByRole('button', { name: t('login:start.signin.email') }));
    await user.type(emailField(), EMAIL);
    await user.type(screen.getByLabelText(t('login:fields.password')), 'Right-Pass-1');
    await user.click(screen.getByRole('button', { name: t('login:signin.submit') }));

    await waitFor(() => expect(auth.startSession).toHaveBeenCalled());
    expect(countYearWrapSignIn).toHaveBeenCalledTimes(times);
  });

  it('remembers that a visitor came from the yearly wrap page', () => {
    renderLandingButtons(ROUTES.YEAR_WRAP_URL);

    expect(screen.getByRole('link', { name: t('home:navLogin') })).toHaveAttribute(
      'href',
      `${ROUTES.LOGIN_URL}?from=year-wrap`
    );
  });

  it('offers a signed in visitor the app instead', () => {
    auth.user = { _id: 'u1' };
    renderLandingButtons('/');

    expect(screen.getByRole('link', { name: t('home:goToApp') })).toHaveAttribute(
      'href',
      ROUTES.OVERVIEW_URL
    );
    expect(screen.queryByRole('link', { name: t('home:navLogin') })).not.toBeInTheDocument();
  });

  it('never sends the public or sign in pages along as a destination', () => {
    expect(buildAuthUrl(ROUTES.LOGIN_URL, '/')).toBe(ROUTES.LOGIN_URL);
    expect(buildAuthUrl(ROUTES.LOGIN_URL, '/signup?flow=verify')).toBe(ROUTES.LOGIN_URL);
    expect(buildAuthUrl(ROUTES.LOGIN_URL, '/tools')).toBe('/login?next=%2Ftools');
  });
});
