import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as api from '@/api/passwordAuth';
import { renderWithProviders } from '@/test/renderWithProviders';

import { apiError, FlowHarness, networkError, signedIn } from './flowHarness';

vi.mock('@/api/passwordAuth');

const INVALID =
  'האימייל או הסיסמה לא נכונים. נרשמת עם Google? אפשר להתחבר איתו, או לבחור ״שכחתי סיסמה״ כדי לקבוע סיסמה.';

const fillAndSubmit = async (
  user: ReturnType<typeof renderWithProviders>['user'],
  password = 'Secret-pass-1'
) => {
  await user.type(screen.getByLabelText('אימייל'), 'or@example.com');
  await user.type(screen.getByLabelText('סיסמה'), password);
  await user.click(screen.getByRole('button', { name: 'כניסה' }));
};

describe('sign-in screen', () => {
  beforeEach(() => vi.resetAllMocks());

  it('signs in and hands the session over', async () => {
    vi.mocked(api.loginWithPassword).mockResolvedValue(signedIn);
    const onSignedIn = vi.fn();
    const { user } = renderWithProviders(
      <FlowHarness initialStep="signin" onSignedIn={onSignedIn} />
    );

    await fillAndSubmit(user);

    await waitFor(() => expect(onSignedIn).toHaveBeenCalledWith(signedIn));
    expect(vi.mocked(api.loginWithPassword).mock.calls[0][0]).toEqual({
      email: 'or@example.com',
      password: 'Secret-pass-1',
    });
  });

  it('checks the fields before sending anything', async () => {
    const { user } = renderWithProviders(<FlowHarness initialStep="signin" />);

    await user.type(screen.getByLabelText('אימייל'), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'כניסה' }));

    expect(await screen.findByText('האימייל לא נראה תקין')).toBeInTheDocument();
    expect(screen.getByText('צריך סיסמה')).toBeInTheDocument();
    expect(api.loginWithPassword).not.toHaveBeenCalled();
  });

  it('shows one message for every wrong-credentials answer, hinting at Google', async () => {
    vi.mocked(api.loginWithPassword).mockRejectedValue(apiError(401, 'INVALID_CREDENTIALS'));
    const { user } = renderWithProviders(<FlowHarness initialStep="signin" />);

    await fillAndSubmit(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(INVALID);
  });

  it('asks to wait with a minutes and seconds countdown when slowed down', async () => {
    vi.mocked(api.loginWithPassword).mockRejectedValue(
      apiError(429, 'RATE_LIMITED', { retryAfterSeconds: 75 })
    );
    const { user } = renderWithProviders(<FlowHarness initialStep="signin" />);

    await fillAndSubmit(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'יותר מדי ניסיונות. נסה שוב בעוד 1:15.'
    );
  });

  it('offers a retry when there is no connection', async () => {
    vi.mocked(api.loginWithPassword)
      .mockRejectedValueOnce(networkError())
      .mockResolvedValueOnce(signedIn);
    const onSignedIn = vi.fn();
    const { user } = renderWithProviders(
      <FlowHarness initialStep="signin" onSignedIn={onSignedIn} />
    );

    await fillAndSubmit(user);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'אין חיבור כרגע. בדוק את האינטרנט ונסה שוב.'
    );

    await user.click(screen.getByRole('button', { name: 'נסה שוב' }));
    await waitFor(() => expect(onSignedIn).toHaveBeenCalled());
  });

  it('shows a busy button that keeps its name while the request runs', async () => {
    vi.mocked(api.loginWithPassword).mockReturnValue(new Promise(() => {}));
    const { user } = renderWithProviders(<FlowHarness initialStep="signin" />);

    await fillAndSubmit(user);

    const button = await screen.findByRole('button', { name: 'כניסה' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('shows and hides the password with a labelled eye button', async () => {
    const { user } = renderWithProviders(<FlowHarness initialStep="signin" />);
    const password = screen.getByLabelText('סיסמה');

    expect(password).toHaveAttribute('type', 'password');
    expect(password).toHaveAttribute('dir', 'ltr');
    await user.click(screen.getByRole('button', { name: 'הצג סיסמה' }));
    expect(password).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: 'הסתר סיסמה' }));
    expect(password).toHaveAttribute('type', 'password');
  });

  it('carries the typed email to forgot password', async () => {
    const { user } = renderWithProviders(<FlowHarness initialStep="signin" />);

    await user.type(screen.getByLabelText('אימייל'), 'or@example.com');
    await user.click(screen.getByRole('button', { name: 'שכחתי סיסמה' }));

    expect(screen.getByRole('heading', { name: 'שכחת סיסמה?' })).toBeInTheDocument();
    expect(screen.getByLabelText('אימייל')).toHaveValue('or@example.com');
  });
});
