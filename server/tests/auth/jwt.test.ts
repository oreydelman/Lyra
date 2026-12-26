import jwt, { SignOptions } from 'jsonwebtoken';
import { describe, expect, it } from 'vitest';

import { verifyAndExtractBearerToken } from '../../src/auth/jwt';
import { bearer, signAdminToken, signUserToken } from '../helpers/tokens';

const CLAIMS = { userId: 'user-1', role: 'user' };

const signWith = (options: SignOptions = {}, secret = process.env.JWT_SECRET!) =>
  jwt.sign(CLAIMS, secret, {
    algorithm: 'HS256',
    expiresIn: '1h',
    issuer: process.env.JWT_ISSUER,
    audience: process.env.JWT_AUDIENCE,
    ...options,
  });

const unsignedToken = () =>
  jwt.sign(CLAIMS, '', {
    algorithm: 'none',
    issuer: process.env.JWT_ISSUER,
    audience: process.env.JWT_AUDIENCE,
  });

describe('verifyAndExtractBearerToken', () => {
  it('returns userId and role for a valid user token', () => {
    expect(verifyAndExtractBearerToken(bearer(signUserToken()))).toEqual({
      userId: 'user-1',
      role: 'user',
      issuedAt: expect.any(Number),
    });
  });

  it('returns the admin role for an admin token', () => {
    expect(verifyAndExtractBearerToken(bearer(signAdminToken()))?.role).toBe('admin');
  });

  // Proves the rejections below fail for the reason named, not because of the helper.
  it('accepts the baseline token the rejected ones are built from', () => {
    expect(verifyAndExtractBearerToken(bearer(signWith()))?.userId).toBe('user-1');
  });

  it.each([
    ['has expired', () => signWith({ expiresIn: -60 })],
    ['was signed with another key', () => signWith({}, 'not-the-server-secret')],
    ['was made for another app', () => signWith({ audience: 'another-app' })],
    ['came from another issuer', () => signWith({ issuer: 'another-issuer' })],
    ['uses another algorithm', () => signWith({ algorithm: 'HS512' })],
    ['is not signed at all', unsignedToken],
  ])('rejects a token that %s', (_reason, makeToken) => {
    expect(verifyAndExtractBearerToken(bearer(makeToken()))).toBeNull();
  });
});
