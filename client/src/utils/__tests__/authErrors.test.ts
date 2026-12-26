import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';

import { formatWait, readAuthError } from '@/utils/authErrors';

const responseError = (status: number, data: unknown) =>
  new AxiosError('failed', 'ERR', undefined, undefined, {
    status,
    data,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

describe('readAuthError', () => {
  it('treats a request with no response as a network problem', () => {
    expect(readAuthError(new AxiosError('offline'))).toEqual({ code: 'NETWORK', fields: [] });
    expect(readAuthError(new Error('boom'))).toEqual({ code: 'NETWORK', fields: [] });
  });

  it('reads the code, the wait and the attempts left', () => {
    const error = responseError(429, {
      error: 'RATE_LIMITED',
      details: { retryAfterSeconds: 90, attemptsLeft: 2 },
    });
    expect(readAuthError(error)).toEqual({
      code: 'RATE_LIMITED',
      retryAfterSeconds: 90,
      attemptsLeft: 2,
      fields: [],
    });
  });

  it('reads field rules without any submitted values', () => {
    const error = responseError(400, {
      error: 'INVALID_INPUT',
      details: { fields: [{ field: 'password', rule: 'too_small' }] },
    });
    expect(readAuthError(error).fields).toEqual([{ field: 'password', rule: 'too_small' }]);
  });

  it('falls back to a generic code when the body has none', () => {
    expect(readAuthError(responseError(500, undefined)).code).toBe('GENERIC');
  });
});

describe('formatWait', () => {
  it.each([
    [0, '0:00'],
    [5, '0:05'],
    [60, '1:00'],
    [899, '14:59'],
  ])('shows %i seconds as %s', (seconds, text) => {
    expect(formatWait(seconds)).toBe(text);
  });
});
