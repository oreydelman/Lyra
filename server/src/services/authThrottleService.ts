import { AUTH_ERROR_CODES } from '@lyra/shared';

import { hashSubject } from '../auth/secrets';
import { ApiError } from '../errors/ApiError';
import {
  clearThrottles,
  findThrottles,
  incrementThrottle,
  setThrottleBlock,
} from '../repositories/authThrottleRepository';

export type ThrottleAction = 'login' | 'signup' | 'code' | 'forgot';
type ThrottleScope = 'ip' | 'email' | 'emailIp';

interface ThrottleRule {
  scope: ThrottleScope;
  free: number;
  baseSeconds: number;
  maxSeconds: number;
  windowSeconds: number;
}

export interface ThrottleSubject {
  ip: string;
  email: string;
}

const HOUR = 60 * 60;
const MAX_WAIT_SECONDS = 15 * 60;

// Waits double after the free tries and stop at 15 minutes, so nobody can lock an owner out for
// longer than that; a successful reset also clears the login waits on that email.
export const THROTTLE_RULES: Readonly<Record<ThrottleAction, ThrottleRule[]>> = {
  login: [
    {
      scope: 'emailIp',
      free: 5,
      baseSeconds: 30,
      maxSeconds: MAX_WAIT_SECONDS,
      windowSeconds: HOUR,
    },
    {
      scope: 'email',
      free: 15,
      baseSeconds: 60,
      maxSeconds: MAX_WAIT_SECONDS,
      windowSeconds: HOUR,
    },
    { scope: 'ip', free: 30, baseSeconds: 60, maxSeconds: MAX_WAIT_SECONDS, windowSeconds: HOUR },
  ],
  code: [
    {
      scope: 'email',
      free: 10,
      baseSeconds: 60,
      maxSeconds: MAX_WAIT_SECONDS,
      windowSeconds: HOUR,
    },
    { scope: 'ip', free: 30, baseSeconds: 60, maxSeconds: MAX_WAIT_SECONDS, windowSeconds: HOUR },
  ],
  signup: [
    { scope: 'email', free: 5, baseSeconds: 60, maxSeconds: MAX_WAIT_SECONDS, windowSeconds: HOUR },
    { scope: 'ip', free: 20, baseSeconds: 60, maxSeconds: MAX_WAIT_SECONDS, windowSeconds: HOUR },
  ],
  forgot: [
    { scope: 'email', free: 5, baseSeconds: 60, maxSeconds: MAX_WAIT_SECONDS, windowSeconds: HOUR },
    { scope: 'ip', free: 20, baseSeconds: 60, maxSeconds: MAX_WAIT_SECONDS, windowSeconds: HOUR },
  ],
};

const scopeValue = (scope: ThrottleScope, { ip, email }: ThrottleSubject) => {
  if (scope === 'ip') {
    return `ip:${ip}`;
  }

  return scope === 'email' ? `email:${email}` : `emailIp:${email}|${ip}`;
};

const keyFor = (action: ThrottleAction, scope: ThrottleScope, subject: ThrottleSubject) =>
  `${action}:${hashSubject(scopeValue(scope, subject))}`;

export const waitSecondsFor = (rule: ThrottleRule, count: number) => {
  const over = count - rule.free;

  if (over <= 0) {
    return 0;
  }

  return Math.min(rule.baseSeconds * 2 ** (over - 1), rule.maxSeconds);
};

const secondsUntil = (date: Date, now: number) => Math.ceil((date.getTime() - now) / 1000);

export const assertNotThrottled = async (
  action: ThrottleAction,
  subject: ThrottleSubject,
  now = Date.now()
) => {
  const keys = THROTTLE_RULES[action].map(rule => keyFor(action, rule.scope, subject));
  const records = await findThrottles(keys);
  const waits = records
    .filter(record => record.blockedUntil && record.blockedUntil.getTime() > now)
    .map(record => secondsUntil(record.blockedUntil!, now));

  if (waits.length > 0) {
    throw ApiError.tooManyRequests(AUTH_ERROR_CODES.RATE_LIMITED, {
      retryAfterSeconds: Math.max(...waits),
    });
  }
};

const registerRuleAttempt = async (
  action: ThrottleAction,
  rule: ThrottleRule,
  subject: ThrottleSubject,
  now: number
) => {
  const key = keyFor(action, rule.scope, subject);
  const record = await incrementThrottle(key, new Date(now + rule.windowSeconds * 1000));
  const waitSeconds = waitSecondsFor(rule, record?.count ?? 0);

  if (waitSeconds > 0) {
    const expiresAt = new Date(now + Math.max(rule.windowSeconds, waitSeconds) * 1000);
    await setThrottleBlock(key, new Date(now + waitSeconds * 1000), expiresAt);
  }
};

export const registerAttempt = async (
  action: ThrottleAction,
  subject: ThrottleSubject,
  now = Date.now()
) => {
  await Promise.all(
    THROTTLE_RULES[action].map(rule => registerRuleAttempt(action, rule, subject, now))
  );
};

export const clearAttempts = async (
  action: ThrottleAction,
  subject: ThrottleSubject,
  scopes: ThrottleScope[] = ['email', 'emailIp']
) => {
  const keys = THROTTLE_RULES[action]
    .filter(rule => scopes.includes(rule.scope))
    .map(rule => keyFor(action, rule.scope, subject));

  await clearThrottles(keys);
};
