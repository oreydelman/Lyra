import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const userRepo = vi.hoisted(() => ({
  acceptTerms: vi.fn(),
  createUser: vi.fn(),
  findByEmail: vi.fn(),
  findById: vi.fn(),
  findByProvider: vi.fn(),
  saveUser: vi.fn(),
  updateLastLogin: vi.fn(),
}));
const analytics = vi.hoisted(() => ({ track: vi.fn() }));

vi.mock('../../src/repositories/userRepository', () => userRepo);
vi.mock('../../src/services/analyticsService', () => analytics);
vi.mock('../../src/services/adminService', () => ({
  recordLoginEvent: vi.fn(async () => undefined),
}));
vi.mock('../../src/services/authAuditService', () => ({
  recordAuthEvent: vi.fn(async () => undefined),
}));
vi.mock('../../src/services/balanceService', () => ({
  syncAllAccountsForUser: vi.fn(async () => undefined),
}));
vi.mock('../../src/services/workspaceService', () => ({
  createPersonalWorkspaceForNewUser: vi.fn(),
}));
vi.mock('../../src/services/userService', () => ({ createDefaultEntitiesForNewUser: vi.fn() }));
vi.mock('mongoose', async importOriginal => {
  const actual = await importOriginal<typeof import('mongoose')>();
  const session = {
    withTransaction: async (fn: () => Promise<void>) => fn(),
    endSession: async () => undefined,
  };

  return { ...actual, default: { ...actual.default, startSession: async () => session } };
});

import {
  completeSignIn,
  loginAsDevUser,
  loginOrRegister,
  updateLastUserLogin,
} from '../../src/services/authService';

const payload = {
  provider: 'google',
  providerId: 'g-1',
  email: 'a@b.co',
  name: 'A',
  emailVerified: true,
};
const user = {
  _id: new Types.ObjectId(),
  email: 'a@b.co',
  name: 'A',
  role: 'user',
  providers: [] as object[],
};
const duplicate = () => Object.assign(new Error('dup'), { code: 11000 });

beforeEach(() => {
  vi.clearAllMocks();
  analytics.track.mockResolvedValue(undefined);
  userRepo.findByProvider.mockResolvedValue(null);
});

describe('Google sign-in races', () => {
  it('links to the user another sign-in just created', async () => {
    userRepo.findByEmail
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ ...user, providers: [] });
    userRepo.createUser.mockRejectedValue(duplicate());

    const result = await loginOrRegister(payload);

    expect(result.email).toBe('a@b.co');
    expect(userRepo.saveUser).toHaveBeenCalled();
  });

  it('rethrows when the duplicate cannot be found again', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    userRepo.createUser.mockRejectedValue(duplicate());

    await expect(loginOrRegister(payload)).rejects.toThrow('dup');
  });

  it('rethrows any other failure', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    userRepo.createUser.mockRejectedValue(new Error('database down'));

    await expect(loginOrRegister(payload)).rejects.toThrow('database down');
  });

  it('fails when the new user cannot be read back', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    userRepo.createUser.mockResolvedValue(user);
    userRepo.findById.mockResolvedValue(null);

    await expect(loginOrRegister(payload)).rejects.toThrow('Newly created user not found');
  });

  it('keeps going when analytics tracking fails for a new user', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    userRepo.createUser.mockResolvedValue(user);
    userRepo.findById.mockResolvedValue(user);
    analytics.track.mockRejectedValue(new Error('analytics down'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    await expect(loginOrRegister(payload)).resolves.toBe(user);
    await new Promise(resolve => setImmediate(resolve));
    error.mockRestore();
  });
});

describe('after sign-in', () => {
  it('does not fail the sign-in when saving the last login time fails', async () => {
    userRepo.updateLastLogin.mockRejectedValue(new Error('db down'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    await expect(updateLastUserLogin('id')).resolves.toBeUndefined();
    error.mockRestore();
  });

  it('issues a session for any sign-in method', async () => {
    userRepo.updateLastLogin.mockResolvedValue(user);

    const session = await completeSignIn(user as never);

    expect(session.token).toEqual(expect.any(String));
    expect(session.showTerms).toBe(true);
  });
});

describe('dev login', () => {
  it('needs a configured email and an existing user', async () => {
    delete process.env.DEV_AUTH_BYPASS_EMAIL;
    await expect(loginAsDevUser()).rejects.toThrow('DEV_AUTH_BYPASS_EMAIL is not set');

    process.env.DEV_AUTH_BYPASS_EMAIL = 'dev@b.co';
    userRepo.findByEmail.mockResolvedValue(null);
    await expect(loginAsDevUser()).rejects.toThrow('Dev bypass user not found');

    userRepo.findByEmail.mockResolvedValue(user);
    expect((await loginAsDevUser()).token).toEqual(expect.any(String));
    delete process.env.DEV_AUTH_BYPASS_EMAIL;
  });
});
