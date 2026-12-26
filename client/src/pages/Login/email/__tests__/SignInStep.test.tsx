import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as api from '@/api/passwordAuth';
import { renderWithProviders } from '@/test/renderWithProviders';
import { t } from '@/test/t';

import { apiError, FlowHarness, networkError, signedIn } from './flowHarness';

vi.mock('@/api/passwordAuth');

const INVALID = t('login:signin.invalid');

const fillAndSubmit = async (
  user: ReturnType<typeof renderWithProviders>['user'],
  password = 'Secret-pass-1'
) => {
  await user.type(screen.getByLabelText(t('login:fields.email')), 'or@example.com');
  await user.type(screen.getByLabelText(t('login:fields.password')), password);
  await user.click(screen.getByRole('button', { name: t('login:signin.submit') }));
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

    await user.type(screen.getByLabelText(t('login:fields.email')), 'not-an-email');
    await user.click(screen.getByRole('button', { name: t('login:signin.submit') }));

    expect(await screen.findByText(t('login:auth.validation.emailInvalid'))).toBeInTheDocument();
    expect(screen.getByText(t('login:auth.validation.passwordRequired'))).toBeInTheDocument();
    expect(api.loginWithPassword).not.toHaveBeenCalled();
  });

  it('shows one message for every wrong-credentials answer and points Google users back', async () => {
    vi.mocked(api.loginWithPassword).mockRejectedValue(apiError(401, 'INVALID_CREDENTIALS'));
    const { user } = renderWithProviders(<FlowHarness initialStep="signin" />);

    await fillAndSubmit(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(INVALID);
    expect(screen.getByRole('button', { name: t('login:signin.googleAction') })).toBeVisible();
  });

  it('asks to wait with a minutes and seconds countdown when slowed down', async () => {
    vi.mocked(api.loginWithPassword).mockRejectedValue(
      apiError(429, 'RATE_LIMITED', { retryAfterSeconds: 75 })
    );
    const { user } = renderWithProviders(<FlowHarness initialStep="signin" />);

    await fillAndSubmit(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      t('login:errors.RATE_LIMITED', { time: '1:15' })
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
    expect(await screen.findByRole('alert')).toHaveTextContent(t('login:errors.NETWORK'));

    await user.click(screen.getByRole('button', { name: t('login:errors.retry') }));
    await waitFor(() => expect(onSignedIn).toHaveBeenCalled());
  });

  it('carries the typed email to forgot password', async () => {
    const { user } = renderWithProviders(<FlowHarness initialStep="signin" />);

    await user.type(screen.getByLabelText(t('login:fields.email')), 'or@example.com');
    await user.click(screen.getByRole('button', { name: t('login:signin.forgot') }));

    expect(screen.getByRole('heading', { name: t('login:forgot.title') })).toBeInTheDocument();
    expect(screen.getByLabelText(t('login:fields.email'))).toHaveValue('or@example.com');
  });
});
