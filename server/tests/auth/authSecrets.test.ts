import { describe, expect, it } from 'vitest';

import {
  equalHashes,
  generateNumericCode,
  hashAuthCode,
  hashSubject,
} from '../../src/auth/secrets';

describe('auth code hashing', () => {
  it('binds a code to its purpose and email', () => {
    const base = hashAuthCode('signup', 'a@b.co', '123456');

    expect(hashAuthCode('signup', 'a@b.co', '123456')).toBe(base);
    expect(hashAuthCode('reset', 'a@b.co', '123456')).not.toBe(base);
    expect(hashAuthCode('signup', 'c@b.co', '123456')).not.toBe(base);
    expect(hashAuthCode('signup', 'a@b.co', '123457')).not.toBe(base);
    expect(base).not.toContain('123456');
  });

  it('compares hashes safely, including different lengths', () => {
    const hash = hashSubject('x');

    expect(equalHashes(hash, hash)).toBe(true);
    expect(equalHashes(hash, hashSubject('y'))).toBe(false);
    expect(equalHashes(hash, 'abcd')).toBe(false);
  });

  it('generates six-digit codes, leading zeros included', () => {
    const codes = Array.from({ length: 2000 }, () => generateNumericCode(6));

    expect(codes.every(code => /^\d{6}$/.test(code))).toBe(true);
    expect(new Set(codes).size).toBeGreaterThan(1900);
    expect(codes.some(code => code.startsWith('0'))).toBe(true);
  });

  it('hides emails and IPs behind a keyed hash', () => {
    expect(hashSubject('email:a@b.co')).toMatch(/^[a-f\d]{64}$/);
    expect(hashSubject('email:a@b.co')).not.toContain('a@b.co');
  });
});
