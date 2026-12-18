import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as api from '@/api/passwordAuth';
import { renderWithProviders } from '@/test/renderWithProviders';
import { t } from '@/test/t';

import { apiError, FlowHarness, signedIn } from './flowHarness';

vi.mock('@/api/passwordAuth');

const EMAIL = 'or.eydelma242@example.com';
const PASSWORD = 'Correct-Horse-42';

type User = ReturnType<typeof renderWithProviders>['user'];

const fillSignup = async (user: User, { email = EMAIL, password = PASSWORD } = {}) => {
  await user.type(screen.getByLabelText(t('login:fields.email')), email);
  await user.type(screen.getByLabelText(t('login:fields.password')), password);
};

const reachVerify = async (user: User) => {
  vi.mocked(api.startSignup).mockResolvedValue({
    status: 'code_sent',
    resendInSeconds: 60,
  } as never);
  await fillSignup(user);
  await user.click(screen.getByRole('button', { name: t('login:signup.submit') }));
  await screen.findByRole('heading', { name: t('login:verify.title') });
};

const typeCode = async (user: User, code: string) => {
  await user.click(screen.getByTestId('code-digit-0'));
  await user.keyboard(code);
};

describe('signup screen', () => {
  beforeEach(() => vi.resetAllMocks());

  it('suggests a name from the email and keeps following it until the person edits the name', async () => {
    const { user } = renderWithProviders(<FlowHarness initialStep="signup" />);

    await user.type(screen.getByLabelText(t('login:fields.email')), EMAIL);
    expect(screen.getByLabelText(t('login:fields.name'))).toHaveValue('or');

    await user.clear(screen.getByLabelText(t('login:fields.name')));
    await user.type(screen.getByLabelText(t('login:fields.name')), 'Or Harush');
    await user.type(screen.getByLabelText(t('login:fields.email')), 'x');
    expect(screen.getByLabelText(t('login:fields.name'))).toHaveValue('Or Harush');
  });

  it('refuses a short password and a password that is the email, without sending', async () => {
    const { user } = renderWithProviders(<FlowHarness initialStep="signup" />);

    await fillSignup(user, { password: 'short' });
    await user.click(screen.getByRole('button', { name: t('login:signup.submit') }));
    expect(
      await screen.findByText(t('login:auth.validation.passwordTooShort'))
    ).toBeInTheDocument();

    await user.clear(screen.getByLabelText(t('login:fields.password')));
    await user.type(screen.getByLabelText(t('login:fields.password')), EMAIL.toUpperCase());
    await user.click(screen.getByRole('button', { name: t('login:signup.submit') }));
    expect(await screen.findByText(t('login:auth.validation.passwordIsEmail'))).toBeInTheDocument();
    expect(api.startSignup).not.toHaveBeenCalled();
  });

  it('keeps the form and offers a retry when the code email could not be sent', async () => {
    vi.mocked(api.startSignup).mockRejectedValue(apiError(503, 'EMAIL_SEND_FAILED'));
    const { user } = renderWithProviders(<FlowHarness initialStep="signup" />);

    await fillSignup(user);
    await user.click(screen.getByRole('button', { name: t('login:signup.submit') }));

    expect(await screen.findByRole('alert')).toHaveTextContent(t('login:errors.EMAIL_SEND_FAILED'));
    expect(screen.getByRole('button', { name: t('login:errors.retry') })).toBeEnabled();
    expect(screen.getByLabelText(t('login:fields.email'))).toHaveValue(EMAIL);
  });

  it('marks the fields the server rejected, without echoing what was typed', async () => {
    vi.mocked(api.startSignup).mockRejectedValue(
      apiError(400, 'INVALID_INPUT', { fields: [{ field: 'password', rule: 'too_small' }] })
    );
    const { user } = renderWithProviders(<FlowHarness initialStep="signup" />);

    await fillSignup(user);
    await user.click(screen.getByRole('button', { name: t('login:signup.submit') }));

    await waitFor(() =>
      expect(screen.getByLabelText(t('login:fields.password'))).toHaveAttribute(
        'aria-invalid',
        'true'
      )
    );
  });
});

describe('verify email screen', () => {
  beforeEach(() => vi.resetAllMocks());

  it('names the address, counts down before a resend, and checks the code on the sixth digit', async () => {
    vi.mocked(api.verifySignup).mockResolvedValue(signedIn);
    const onSignedIn = vi.fn();
    const { user } = renderWithProviders(
      <FlowHarness initialStep="signup" onSignedIn={onSignedIn} />
    );

    await reachVerify(user);
    expect(screen.getByText(EMAIL)).toBeInTheDocument();
    expect(
      screen.getByText(text =>
        ['1:00', '0:59'].some(time => text === t('login:verify.notArrived', { time }))
      )
    ).toBeInTheDocument();

    await typeCode(user, '123456');
    await waitFor(() => expect(onSignedIn).toHaveBeenCalledWith(signedIn));
    expect(vi.mocked(api.verifySignup).mock.calls[0][0]).toEqual({ email: EMAIL, code: '123456' });
  });

  it('says how many tries are left and clears the boxes after a wrong code', async () => {
    vi.mocked(api.verifySignup).mockRejectedValue(
      apiError(400, 'INVALID_CODE', { attemptsLeft: 3 })
    );
    const { user } = renderWithProviders(<FlowHarness initialStep="signup" />);

    await reachVerify(user);
    await typeCode(user, '000000');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      t('login:errors.INVALID_CODE_LEFT', { count: 3 })
    );
    expect(screen.getByTestId('code-digit-0')).toHaveValue('');
  });

  it('moves to the existing account question when the email already has an account', async () => {
    vi.mocked(api.verifySignup).mockResolvedValue({
      status: 'existing_account',
      hasGoogle: true,
    } as never);
    const { user } = renderWithProviders(<FlowHarness initialStep="signup" />);

    await reachVerify(user);
    await typeCode(user, '123456');

    expect(
      await screen.findByRole('heading', { name: t('login:existing.title') })
    ).toBeInTheDocument();
  });

  it('goes back to signup after a reload, since the typed password is gone', () => {
    renderWithProviders(<FlowHarness initialStep="verify" />);

    expect(screen.getByRole('heading', { name: t('login:signup.title') })).toBeInTheDocument();
  });
});

describe('existing account question', () => {
  beforeEach(() => vi.resetAllMocks());

  const reachExisting = async (user: User) => {
    vi.mocked(api.verifySignup).mockResolvedValue({
      status: 'existing_account',
      hasGoogle: true,
    } as never);
    await reachVerify(user);
    await typeCode(user, '123456');
    await screen.findByRole('heading', { name: t('login:existing.title') });
  };

  it('adds the password only on yes, and signs in', async () => {
    vi.mocked(api.linkSignupPassword).mockResolvedValue(signedIn);
    const onSignedIn = vi.fn();
    const { user } = renderWithProviders(
      <FlowHarness initialStep="signup" onSignedIn={onSignedIn} />
    );

    await reachExisting(user);
    expect(screen.getByText(t('login:existing.note'))).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: t('login:existing.yes') }));

    await waitFor(() => expect(onSignedIn).toHaveBeenCalled());
    expect(vi.mocked(api.linkSignupPassword).mock.calls[0][0]).toEqual({
      email: EMAIL,
      code: '123456',
      attachPassword: true,
    });
  });

  it('on no, leaves the account alone and goes to sign in', async () => {
    vi.mocked(api.linkSignupPassword).mockResolvedValue({ status: 'declined' });
    const { user } = renderWithProviders(<FlowHarness initialStep="signup" />);

    await reachExisting(user);
    await user.click(screen.getByRole('button', { name: t('login:existing.no') }));

    expect(
      await screen.findByRole('heading', { name: t('login:signin.submit') })
    ).toBeInTheDocument();
    expect(vi.mocked(api.linkSignupPassword).mock.calls[0][0]).toMatchObject({
      attachPassword: false,
    });
  });
});
