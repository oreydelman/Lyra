import { describe, expect, it } from 'vitest';

import {
  hashPassword,
  PASSWORD_HASH_OPTIONS,
  verifyAgainstDummy,
  verifyPassword,
} from '../../src/auth/password';

describe('password hashing', () => {
  it('verifies the right password and rejects a wrong one', async () => {
    const hash = await hashPassword('correct horse 42');

    expect(await verifyPassword(hash, 'correct horse 42')).toBe(true);
    expect(await verifyPassword(hash, 'correct horse 43')).toBe(false);
    expect(await verifyPassword(hash, 'Correct horse 42')).toBe(false);
  });

  it('uses a different salt every time, and the hash never contains the password', async () => {
    const [a, b] = await Promise.all([
      hashPassword('same password'),
      hashPassword('same password'),
    ]);

    expect(a).not.toBe(b);
    expect(a.split('$')[4]).not.toBe(b.split('$')[4]);
    expect(a).not.toContain('same password');
  });

  it('uses argon2id with the intended parameters', async () => {
    const hash = await hashPassword('anything at all');

    expect(hash.startsWith('$argon2id$v=19$m=19456,t=2,p=1$')).toBe(true);
    expect(PASSWORD_HASH_OPTIONS).toMatchObject({ memoryCost: 19456, timeCost: 2, parallelism: 1 });
  });

  it('treats a broken hash as a failed check instead of crashing', async () => {
    expect(await verifyPassword('not-a-hash', 'whatever')).toBe(false);
  });

  it('never matches the dummy check', async () => {
    expect(await verifyAgainstDummy('lyra-dummy-password-never-matches')).toBe(false);
    expect(await verifyAgainstDummy('')).toBe(false);
  });

  it('handles long and unicode passwords', async () => {
    const long = 'פ'.repeat(128);
    const hash = await hashPassword(long);

    expect(await verifyPassword(hash, long)).toBe(true);
    expect(await verifyPassword(hash, long.slice(1))).toBe(false);
  });
});
