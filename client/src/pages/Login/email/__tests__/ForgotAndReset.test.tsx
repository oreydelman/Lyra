import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as api from '@/api/passwordAuth';
import { renderWithProviders } from '@/test/renderWithProviders';

import { apiError, FlowHarness, signedIn } from './flowHarness';

vi.mock('@/api/passwordAuth');

type User = ReturnType<typeof renderWithProviders>['user'];

const reachReset = async (user: User, email: string) => {
  vi.mocked(api.requestPasswordReset).mockResolvedValue({
    status: 'code_sent',
    resendInSeconds: 60,
  } as never);
  await user.type(screen.getByLabelText('אימייל'), email);
  await user.click(screen.getByRole('button', { name: 'שלח קוד' }));
  await screen.findByRole('heading', { name: 'בחר סיסמה חדשה' });
};

describe('forgot and reset password', () => {
  beforeEach(() => vi.resetAllMocks());

  it('explains that Google accounts can add a password here', () => {
    renderWithProviders(<FlowHarness initialStep="forgot" />);

    expect(screen.getByText(/אם נרשמת עם Google, זו גם הדרך להוסיף סיסמה/)).toBeInTheDocument();
  });

  it('says the code went out only if an account exists, then saves the new password and signs in', async () => {
    vi.mocked(api.resetPassword).mockResolvedValue(signedIn);
    const onSignedIn = vi.fn();
    const { user } = renderWithProviders(
      <FlowHarness initialStep="forgot" onSignedIn={onSignedIn} />
    );

    await reachReset(user, 'or@example.com');
    expect(screen.getByText('אם יש חשבון עם האימייל הזה, שלחנו אליו קוד.')).toBeInTheDocument();

    await user.click(screen.getByTestId('code-digit-0'));
    await user.keyboard('654321');
    await user.type(screen.getByLabelText('סיסמה חדשה'), 'Brand-New-Pass-77');
    await user.click(screen.getByRole('button', { name: 'שמור סיסמה' }));

    await waitFor(() => expect(onSignedIn).toHaveBeenCalledWith(signedIn));
    expect(vi.mocked(api.resetPassword).mock.calls[0][0]).toEqual({
      email: 'or@example.com',
      code: '654321',
      password: 'Brand-New-Pass-77',
    });
  });

  it('shows a wrong or expired code the same way', async () => {
    vi.mocked(api.resetPassword).mockRejectedValue(apiError(400, 'INVALID_CODE'));
    const { user } = renderWithProviders(<FlowHarness initialStep="forgot" />);

    await reachReset(user, 'or@example.com');
    await user.click(screen.getByTestId('code-digit-0'));
    await user.keyboard('111111');
    await user.type(screen.getByLabelText('סיסמה חדשה'), 'Brand-New-Pass-77');
    await user.click(screen.getByRole('button', { name: 'שמור סיסמה' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('הקוד לא נכון או שפג תוקפו.');
  });

  it('tells the person to ask for a new code after too many tries', async () => {
    vi.mocked(api.resetPassword).mockRejectedValue(apiError(429, 'TOO_MANY_ATTEMPTS'));
    const { user } = renderWithProviders(<FlowHarness initialStep="forgot" />);

    await reachReset(user, 'or@example.com');
    await user.click(screen.getByTestId('code-digit-0'));
    await user.keyboard('111111');
    await user.type(screen.getByLabelText('סיסמה חדשה'), 'Brand-New-Pass-77');
    await user.click(screen.getByRole('button', { name: 'שמור סיסמה' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'יותר מדי ניסיונות עם הקוד הזה. שלח קוד חדש.'
    );
  });

  it('keeps a very long email readable, left to right', async () => {
    const longEmail = `${'a'.repeat(60)}.${'b'.repeat(60)}@example-company-with-a-long-name.co.il`;
    const { user } = renderWithProviders(<FlowHarness initialStep="forgot" />);

    await reachReset(user, longEmail);
    const shown = screen.getByText(longEmail);
    expect(shown).toHaveAttribute('dir', 'ltr');
    expect(shown).toHaveStyle({ overflowWrap: 'anywhere' });
  });

  it('goes back to forgot password after a reload', () => {
    renderWithProviders(<FlowHarness initialStep="reset" />);

    expect(screen.getByRole('heading', { name: 'שכחת סיסמה?' })).toBeInTheDocument();
  });
});
