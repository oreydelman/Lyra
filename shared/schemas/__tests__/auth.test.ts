import { describe, expect, it } from 'vitest';

import {
  authEmailSchema,
  passwordLoginSchema,
  setPasswordSchema,
  signupStartSchema,
  suggestNameFromEmail,
} from '../auth';

describe('auth email', () => {
  it('lowercases and trims', () => {
    expect(authEmailSchema.parse('  Or.Eydelma242@Gmail.COM ')).toBe('or.eydelma242@gmail.com');
  });

  it('keeps Gmail dots and plus addresses as they are', () => {
    expect(authEmailSchema.parse('o.r+lyra@gmail.com')).toBe('o.r+lyra@gmail.com');
  });

  it.each([
    'ｏr@gmail.com',
    'or@gmаil.com',
    'or\u200b@gmail.com',
    'or @gmail.com',
    'or@',
    '',
    `${'a'.repeat(250)}@x.co`,
  ])('rejects %j', value => {
    expect(authEmailSchema.safeParse(value).success).toBe(false);
  });

  it.each([{ $gt: '' }, ['a@b.co'], null, 42])('rejects non-strings like %j', value => {
    expect(authEmailSchema.safeParse(value).success).toBe(false);
  });
});

describe('signup body', () => {
  const valid = { email: 'a@b.co', name: 'Or', password: 'long enough' };

  it('accepts a valid body', () => {
    expect(signupStartSchema.parse(valid)).toEqual(valid);
  });

  it('requires 8 characters', () => {
    const result = signupStartSchema.safeParse({ ...valid, password: '1234567' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe('auth.validation.passwordTooShort');
  });

  it('rejects a password equal to the email, ignoring case', () => {
    const result = signupStartSchema.safeParse({
      ...valid,
      email: 'Long.Enough@x.co',
      password: 'long.enough@X.co',
    });

    expect(result.error?.issues[0].message).toBe('auth.validation.passwordIsEmail');
  });

  it('rejects unknown fields and missing names', () => {
    expect(signupStartSchema.safeParse({ ...valid, role: 'admin' }).success).toBe(false);
    expect(signupStartSchema.safeParse({ ...valid, name: '   ' }).success).toBe(false);
  });

  it('caps the password at 128 characters', () => {
    expect(signupStartSchema.safeParse({ ...valid, password: 'x'.repeat(129) }).success).toBe(
      false
    );
  });
});

describe('login and set-password bodies', () => {
  it('allows any non-empty password at login, so old rules never lock anyone out', () => {
    expect(passwordLoginSchema.safeParse({ email: 'a@b.co', password: 'x' }).success).toBe(true);
    expect(passwordLoginSchema.safeParse({ email: 'a@b.co', password: '' }).success).toBe(false);
  });

  it('accepts an optional six-digit code when setting a password', () => {
    expect(setPasswordSchema.safeParse({ password: 'long enough', code: '012345' }).success).toBe(
      true
    );
    expect(setPasswordSchema.safeParse({ password: 'long enough', code: '12345' }).success).toBe(
      false
    );
  });
});

describe('suggested name', () => {
  it.each([
    ['or.eydelma242@gmail.com', 'or'],
    ['Or.Eydelma242@gmail.com', 'or'],
    ['dana_k@x.co', 'dana'],
    ['42abc@x.co', ''],
    ['אור.כהן@x.co', 'אור'],
    ['', ''],
  ])('%s gives %j', (email, name) => {
    expect(suggestNameFromEmail(email)).toBe(name);
  });
});

describe('passwordLoginSchema messages', () => {
  it('gives translatable keys for an empty or too long password, never zod defaults', () => {
    const empty = passwordLoginSchema.safeParse({ email: 'a@b.co', password: '' });
    const long = passwordLoginSchema.safeParse({ email: 'a@b.co', password: 'x'.repeat(129) });

    expect(empty.success || empty.error.issues[0].message).toBe('auth.validation.passwordRequired');
    expect(long.success || long.error.issues[0].message).toBe('auth.validation.passwordTooLong');
  });
});
