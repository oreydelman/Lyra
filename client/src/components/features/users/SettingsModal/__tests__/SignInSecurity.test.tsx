import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as api from '@/api/passwordAuth';
import SignInSecurityGroup from '@/components/features/users/SettingsModal/SignInSecurityGroup';
import { apiError } from '@/pages/Login/email/__tests__/flowHarness';
import { useAuth } from '@/providers/AuthProvider';
import { renderWithProviders } from '@/test/renderWithProviders';

vi.mock('@/api/passwordAuth');
vi.mock('@/providers/AuthProvider', () => ({ useAuth: vi.fn() }));

const googleUser = {
  _id: 'u1',
  email: 'maya@example.com',
  name: 'Maya',
  hasPassword: false,
  providers: [{ provider: 'google', providerId: 'g-1' }],
};

const updateUser = vi.fn();

const renderGroup = (user = googleUser) => {
  vi.mocked(useAuth).mockReturnValue({ user, updateUser } as never);

  return renderWithProviders(<SignInSecurityGroup />);
};

type User = ReturnType<typeof renderWithProviders>['user'];

const fillPasswords = async (user: User, password = 'Settings-Pass-55', confirm = password) => {
  await user.type(screen.getByLabelText('סיסמה חדשה'), password);
  await user.type(screen.getByLabelText('אימות סיסמה'), confirm);
  await user.click(screen.getByRole('button', { name: 'שמור סיסמה' }));
};

describe('sign-in and security settings', () => {
  beforeEach(() => vi.resetAllMocks());

  it('shows Google as connected and no password yet', () => {
    renderGroup();

    expect(screen.getByText('מחובר')).toBeInTheDocument();
    expect(
      screen.getByText('לא הוגדרה. אפשר להוסיף כדי להתחבר גם בלי Google.')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'הגדר' })).toBeInTheDocument();
  });

  it('shows a set password with a change button', () => {
    renderGroup({ ...googleUser, hasPassword: true });

    expect(screen.getByText('הוגדרה. אפשר להתחבר גם בלי Google.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'שינוי' })).toBeInTheDocument();
  });

  it('hides the Google row for an account without Google', () => {
    renderGroup({ ...googleUser, providers: [], hasPassword: true });

    expect(screen.queryByText('מחובר')).not.toBeInTheDocument();
  });

  it('refuses mismatched passwords without sending', async () => {
    const { user } = renderGroup();

    await user.click(screen.getByRole('button', { name: 'הגדר' }));
    await fillPasswords(user, 'Settings-Pass-55', 'Settings-Pass-56');

    expect(await screen.findByText('הסיסמאות לא תואמות')).toBeInTheDocument();
    expect(api.setPassword).not.toHaveBeenCalled();
  });

  it('saves straight away after a recent sign-in and updates the account', async () => {
    vi.mocked(api.setPassword).mockResolvedValue({
      user: { ...googleUser, hasPassword: true },
    } as never);
    const { user } = renderGroup();

    await user.click(screen.getByRole('button', { name: 'הגדר' }));
    await fillPasswords(user);

    await waitFor(() =>
      expect(updateUser).toHaveBeenCalledWith(expect.objectContaining({ hasPassword: true }))
    );
    expect(vi.mocked(api.setPassword).mock.calls[0][0]).toEqual({ password: 'Settings-Pass-55' });
    expect(
      await screen.findByText('הסיסמה נשמרה. עכשיו אפשר להתחבר גם עם אימייל.')
    ).toBeInTheDocument();
  });

  it('asks for an emailed code when the sign-in is old, and sends it with the password', async () => {
    vi.mocked(api.setPassword)
      .mockRejectedValueOnce(apiError(403, 'RECENT_LOGIN_REQUIRED'))
      .mockResolvedValueOnce({ user: { ...googleUser, hasPassword: true } } as never);
    vi.mocked(api.requestSetPasswordCode).mockResolvedValue({
      status: 'code_sent',
      resendInSeconds: 60,
    } as never);
    const { user } = renderGroup();

    await user.click(screen.getByRole('button', { name: 'הגדר' }));
    await fillPasswords(user);

    expect(
      await screen.findByText(/כדי להגן על החשבון, שלחנו קוד אל maya@example.com/)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'שמור סיסמה' })).toBeDisabled();

    await user.click(screen.getByTestId('code-digit-0'));
    await user.keyboard('246810');
    await user.click(screen.getByRole('button', { name: 'שמור סיסמה' }));

    await waitFor(() => expect(api.setPassword).toHaveBeenCalledTimes(2));
    expect(vi.mocked(api.setPassword).mock.calls[1][0]).toEqual({
      password: 'Settings-Pass-55',
      code: '246810',
    });
  });
});
