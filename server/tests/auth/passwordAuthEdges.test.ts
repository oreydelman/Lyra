import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Branches that need a race or a failing dependency, which a real database cannot stage on demand.
const userRepo = vi.hoisted(() => ({
  findByEmail: vi.fn(),
  findByEmailWithPasswordHash: vi.fn(),
  findById: vi.fn(),
  setPasswordHash: vi.fn(),
}));
const codeService = vi.hoisted(() => ({
  checkCode: vi.fn(),
  issueCode: vi.fn(),
  markCodeVerified: vi.fn(),
  takeCode: vi.fn(),
}));
const codeRepo = vi.hoisted(() => ({ clearVerified: vi.fn(), deleteCodeById: vi.fn() }));
const authService = vi.hoisted(() => ({
  completeSignIn: vi.fn(),
  registerNewUserAtomically: vi.fn(),
}));
const audit = vi.hoisted(() => ({ recordAuthEvent: vi.fn() }));
const analytics = vi.hoisted(() => ({ track: vi.fn() }));

vi.mock('../../src/repositories/userRepository', () => userRepo);
vi.mock('../../src/services/authCodeService', () => codeService);
vi.mock('../../src/repositories/authCodeRepository', () => codeRepo);
vi.mock('../../src/services/authService', () => authService);
vi.mock('../../src/services/authAuditService', () => audit);
vi.mock('../../src/services/analyticsService', () => analytics);
vi.mock('../../src/services/authThrottleService', () => ({
  assertNotThrottled: vi.fn(async () => undefined),
  registerAttempt: vi.fn(async () => undefined),
  clearAttempts: vi.fn(async () => undefined),
}));

import {
  linkSignupPassword,
  loginWithPassword,
  requestPasswordReset,
  resetPassword,
  setPasswordForUser,
  verifySignup,
} from '../../src/services/passwordAuthService';

const ctx = { ip: '10.0.0.1', locale: 'he' as const };
const record = {
  _id: new Types.ObjectId(),
  purpose: 'signup',
  email: 'a@b.co',
  codeHash: 'h',
  attempts: 0,
  expiresAt: new Date(Date.now() + 60_000),
  lastSentAt: new Date(),
  verifiedAt: new Date(),
  pendingSignup: { name: 'A', passwordHash: '$argon2id$x' },
};
const user = { _id: new Types.ObjectId(), email: 'a@b.co', providers: [], role: 'user' };

beforeEach(() => {
  vi.clearAllMocks();
  codeService.checkCode.mockResolvedValue(record);
  codeService.markCodeVerified.mockResolvedValue(record);
  codeService.takeCode.mockResolvedValue(record);
  authService.completeSignIn.mockResolvedValue({ token: 't', user, showTerms: false });
  audit.recordAuthEvent.mockResolvedValue(undefined);
  analytics.track.mockResolvedValue(undefined);
});

describe('signup verification races and failures', () => {
  it('answers "existing account" when another sign-in created the email a moment earlier', async () => {
    userRepo.findByEmail
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ ...user, providers: [{ provider: 'google' }] });
    authService.registerNewUserAtomically.mockRejectedValue(
      Object.assign(new Error('dup'), { code: 11000 })
    );

    const result = await verifySignup({ email: 'a@b.co', code: '123456' }, ctx);

    expect(result).toEqual({ status: 'existing_account', hasGoogle: true, hasPassword: false });
  });

  it('frees the code for a retry when creating the user fails for another reason', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    authService.registerNewUserAtomically.mockRejectedValue(new Error('database down'));

    await expect(verifySignup({ email: 'a@b.co', code: '123456' }, ctx)).rejects.toThrow(
      'database down'
    );
    expect(codeRepo.clearVerified).toHaveBeenCalledWith(record._id);
  });

  it('frees the code when a duplicate shows up but the other user is gone again', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    authService.registerNewUserAtomically.mockRejectedValue(
      Object.assign(new Error('dup'), { code: 11000 })
    );

    await expect(verifySignup({ email: 'a@b.co', code: '123456' }, ctx)).rejects.toThrow('dup');
    expect(codeRepo.clearVerified).toHaveBeenCalled();
  });

  it('rejects the second of two simultaneous verifies', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    codeService.markCodeVerified.mockResolvedValue(null);

    await expect(verifySignup({ email: 'a@b.co', code: '123456' }, ctx)).rejects.toMatchObject({
      message: 'INVALID_CODE',
    });
    expect(authService.registerNewUserAtomically).not.toHaveBeenCalled();
  });

  it('still signs the user in when analytics tracking fails', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    authService.registerNewUserAtomically.mockResolvedValue(user);
    analytics.track.mockRejectedValue(new Error('analytics down'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const result = await verifySignup({ email: 'a@b.co', code: '123456' }, ctx);
    await new Promise(resolve => setImmediate(resolve));

    expect(result.status).toBe('signed_in');
    expect(error.mock.calls.join(' ')).not.toContain('a@b.co');
    error.mockRestore();
  });
});

describe('when a user disappears mid-flow', () => {
  it('falls back to the known user if the password update returns nothing', async () => {
    userRepo.findByEmail.mockResolvedValue(user);
    userRepo.setPasswordHash.mockResolvedValue(null);

    await linkSignupPassword({ email: 'a@b.co', code: '123456', attachPassword: true }, ctx);
    await resetPassword({ email: 'a@b.co', code: '123456', password: 'new pass 123' }, { ...ctx });
    userRepo.findById.mockResolvedValue(user);
    await setPasswordForUser(
      {
        userId: String(user._id),
        tokenIssuedAt: Math.floor(Date.now() / 1000),
        password: 'new pass 123',
      },
      ctx
    );

    expect(authService.completeSignIn).toHaveBeenCalledWith(user);
  });

  it('uses the found user when reloading after login returns nothing', async () => {
    const { hashPassword } = await import('../../src/auth/password');
    userRepo.findByEmailWithPasswordHash.mockResolvedValue({
      ...user,
      auth: { passwordHash: await hashPassword('right one 1') },
    });
    userRepo.findById.mockResolvedValue(null);

    const result = await loginWithPassword({ email: 'a@b.co', password: 'right one 1' }, ctx);

    expect(result.status).toBe('signed_in');
  });
});

describe('password reset background work', () => {
  it('swallows and logs, without the email, an unexpected failure', async () => {
    userRepo.findByEmail.mockRejectedValue(new Error('db gone for a@b.co'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const { response, delivery } = await requestPasswordReset('a@b.co', ctx);
    await delivery;

    expect(response.status).toBe('code_sent_if_exists');
    expect(error.mock.calls.join(' ')).toContain('unexpected');
    expect(error.mock.calls.join(' ')).not.toContain('a@b.co');
    error.mockRestore();
  });

  it('logs only the reason code when sending fails', async () => {
    userRepo.findByEmail.mockResolvedValue(user);
    const { ApiError } = await import('../../src/errors/ApiError');
    codeService.issueCode.mockRejectedValue(ApiError.serviceUnavailable('EMAIL_SEND_FAILED'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const { delivery } = await requestPasswordReset('a@b.co', ctx);
    await delivery;

    expect(error.mock.calls.join(' ')).toContain('EMAIL_SEND_FAILED');
    expect(error.mock.calls.join(' ')).not.toContain('a@b.co');
    error.mockRestore();
  });
});
