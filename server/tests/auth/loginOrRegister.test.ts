import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as userRepository from '../../src/repositories/userRepository';
import { loginOrRegister } from '../../src/services/authService';

vi.mock('../../src/repositories/userRepository', () => ({
  acceptTerms: vi.fn(),
  createUser: vi.fn(),
  findByEmail: vi.fn(),
  findById: vi.fn(),
  findByProvider: vi.fn(),
  saveUser: vi.fn(),
  updateLastLogin: vi.fn(),
}));
vi.mock('../../src/services/adminService', () => ({ recordLoginEvent: vi.fn() }));
vi.mock('../../src/services/analyticsService', () => ({ track: vi.fn() }));
vi.mock('../../src/services/balanceService', () => ({ syncAllAccountsForUser: vi.fn() }));
vi.mock('../../src/services/userService', () => ({ createDefaultEntitiesForNewUser: vi.fn() }));
vi.mock('../../src/services/workspaceService', () => ({
  createPersonalWorkspaceForNewUser: vi.fn(),
}));

const GOOGLE_PICTURE = 'https://lh3.googleusercontent.com/a/new-photo';

const googleLogin = (picture?: string) => ({
  provider: 'google',
  providerId: 'google-sub-1',
  email: 'dana@example.com',
  name: 'Dana',
  picture,
});

const existingUser = (picture?: string) =>
  ({ _id: 'user-1', email: 'dana@example.com', name: 'Dana', picture, providers: [] }) as never;

beforeEach(() => {
  vi.clearAllMocks();
});

describe('loginOrRegister', () => {
  it('stores the Google photo for a user who had none', async () => {
    vi.mocked(userRepository.findByProvider).mockResolvedValue(existingUser());

    const user = await loginOrRegister(googleLogin(GOOGLE_PICTURE));

    expect(user.picture).toBe(GOOGLE_PICTURE);
    expect(userRepository.saveUser).toHaveBeenCalledTimes(1);
  });

  it('replaces a photo link Google has since changed', async () => {
    vi.mocked(userRepository.findByProvider).mockResolvedValue(existingUser('https://old'));

    const user = await loginOrRegister(googleLogin(GOOGLE_PICTURE));

    expect(user.picture).toBe(GOOGLE_PICTURE);
  });

  it('writes nothing when the photo is unchanged', async () => {
    vi.mocked(userRepository.findByProvider).mockResolvedValue(existingUser(GOOGLE_PICTURE));

    await loginOrRegister(googleLogin(GOOGLE_PICTURE));

    expect(userRepository.saveUser).not.toHaveBeenCalled();
  });

  it('keeps the stored photo when Google sends none', async () => {
    vi.mocked(userRepository.findByProvider).mockResolvedValue(existingUser('https://kept'));

    const user = await loginOrRegister(googleLogin());

    expect(user.picture).toBe('https://kept');
    expect(userRepository.saveUser).not.toHaveBeenCalled();
  });
});
