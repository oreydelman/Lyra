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
const passwords = vi.hoisted(() => ({ dummyChecks: 0 }));
const analytics = vi.hoisted(() => ({ track: vi.fn() }));

vi.mock('../../src/repositories/userRepository', () => userRepo);
vi.mock('../../src/services/authCodeService', () => codeService);
vi.mock('../../src/repositories/authCodeRepository', () => codeRepo);
vi.mock('../../src/services/authService', () => authService);
vi.mock('../../src/services/authAuditService', () => audit);
vi.mock('../../src/services/analyticsService', () => analytics);
vi.mock('../../src/auth/password', async importOriginal => {
  const actual = await importOriginal<typeof import('../../src/auth/password')>();

  return {
    ...actual,
    verifyAgainstDummy: async (password: string) => {
      passwords.dummyChecks += 1;

      return actual.verifyAgainstDummy(password);
    },
  };
});
vi.mock('../../src/services/authThrottleService', () => ({
  assertNotThrottled: vi.fn(async () => undefined),
  registerAttempt: vi.fn(async () => undefined),
  clearAttempts: vi.fn(async () => undefined),
}));

import {
  loginWithPassword,
  requestPasswordReset,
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
  passwords.dummyChecks = 0;
  codeService.checkCode.mockResolvedValue(record);
  codeService.markCodeVerified.mockResolvedValue(record);
  codeService.takeCode.mockResolvedValue(record);
  authService.completeSignIn.mockResolvedValue({ token: 't', user, showTerms: false });
  audit.recordAuthEvent.mockResolvedValue(undefined);
  analytics.track.mockResolvedValue(undefined);
});

describe('signup verification failures', () => {
  it('frees the code for a retry when creating the user fails for another reason', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    authService.registerNewUserAtomically.mockRejectedValue(new Error('database down'));

    await expect(verifySignup({ email: 'a@b.co', code: '123456' }, ctx)).rejects.toThrow(
      'database down'
    );
    expect(codeRepo.clearVerified).toHaveBeenCalledWith(record._id);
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
});

describe('login timing', () => {
  // A hash check costs tens of milliseconds, so skipping it would reveal which emails have a password.
  it.each([
    ['an unknown email', null],
    ['a Google-only account', { ...user, auth: undefined }],
  ])('still runs a full hash check for %s', async (_label, found) => {
    userRepo.findByEmailWithPasswordHash.mockResolvedValue(found);

    await expect(
      loginWithPassword({ email: 'a@b.co', password: 'Whatever-123' }, ctx)
    ).rejects.toMatchObject({ statusCode: 401 });
    expect(passwords.dummyChecks).toBe(1);
  });
});
