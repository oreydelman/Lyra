import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as api from '@/api/passwordAuth';
import SignInSecurityGroup from '@/components/features/users/SettingsModal/SignInSecurityGroup';
import { apiError } from '@/pages/Login/email/__tests__/flowHarness';
import { useAuth } from '@/providers/AuthProvider';
import { renderWithProviders } from '@/test/renderWithProviders';
import { t } from '@/test/t';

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
  await user.type(screen.getByLabelText(t('login:fields.newPassword')), password);
  await user.type(screen.getByLabelText(t('login:fields.confirmPassword')), confirm);
  await user.click(screen.getByRole('button', { name: t('user:settingsModal.security.save') }));
};

describe('sign-in and security settings', () => {
  beforeEach(() => vi.resetAllMocks());

  it.each([
    ['Google only', googleUser, { google: true, helper: 'passwordNotSet', button: 'set' }],
    [
      'Google and a password',
      { ...googleUser, hasPassword: true },
      { google: true, helper: 'passwordSet', button: 'change' },
    ],
    [
      'a password only',
      { ...googleUser, providers: [], hasPassword: true },
      { google: false, helper: 'passwordSet', button: 'change' },
    ],
  ] as const)('shows the rows for %s', (_label, account, expected) => {
    renderGroup(account as typeof googleUser);

    expect(!!screen.queryByText(t('user:settingsModal.security.googleConnected'))).toBe(
      expected.google
    );
    expect(
      screen.getByText(t(`user:settingsModal.security.${expected.helper}`))
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: t(`user:settingsModal.security.${expected.button}`) })
    ).toBeInTheDocument();
  });

  it('refuses mismatched passwords without sending', async () => {
    const { user } = renderGroup();

    await user.click(screen.getByRole('button', { name: t('user:settingsModal.security.set') }));
    await fillPasswords(user, 'Settings-Pass-55', 'Settings-Pass-56');

    expect(
      await screen.findByText(t('login:auth.validation.passwordsDontMatch'))
    ).toBeInTheDocument();
    expect(api.setPassword).not.toHaveBeenCalled();
  });

  it('saves straight away after a recent sign-in and updates the account', async () => {
    vi.mocked(api.setPassword).mockResolvedValue({
      user: { ...googleUser, hasPassword: true },
    } as never);
    const { user } = renderGroup();

    await user.click(screen.getByRole('button', { name: t('user:settingsModal.security.set') }));
    await fillPasswords(user);

    await waitFor(() =>
      expect(updateUser).toHaveBeenCalledWith(expect.objectContaining({ hasPassword: true }))
    );
    expect(vi.mocked(api.setPassword).mock.calls[0][0]).toEqual({ password: 'Settings-Pass-55' });
    expect(await screen.findByText(t('user:settingsModal.security.saved'))).toBeInTheDocument();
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

    await user.click(screen.getByRole('button', { name: t('user:settingsModal.security.set') }));
    await fillPasswords(user);

    expect(
      await screen.findByText(
        t('user:settingsModal.security.codeNeeded', { email: 'maya@example.com' })
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: t('user:settingsModal.security.save') })
    ).toBeDisabled();

    await user.click(screen.getByTestId('code-digit-0'));
    await user.keyboard('246810');
    await user.click(screen.getByRole('button', { name: t('user:settingsModal.security.save') }));

    await waitFor(() => expect(api.setPassword).toHaveBeenCalledTimes(2));
    expect(vi.mocked(api.setPassword).mock.calls[1][0]).toEqual({
      password: 'Settings-Pass-55',
      code: '246810',
    });
  });
});
