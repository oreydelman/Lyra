import { beforeEach, describe, expect, it, vi } from 'vitest';

import AuthThrottle from '../../../src/models/AuthThrottle';
import { assertNotThrottled } from '../../../src/services/authThrottleService';
import { anonymous } from '../helpers/api';
import {
  authMailbox,
  freshIp,
  googleLogin,
  postAuth,
  signUpFully,
  uniqueEmail,
} from '../helpers/auth';

vi.mock('../../../src/services/authEmailService', async () => {
  const { fakeSendAuthCodeEmail } = await import('../helpers/authFakes');

  return { sendAuthCodeEmail: fakeSendAuthCodeEmail };
});

vi.mock('google-auth-library', async () => {
  const { fakeVerifyIdToken } = await import('../helpers/authFakes');

  return {
    OAuth2Client: class {
      verifyIdToken = fakeVerifyIdToken;
    },
  };
});

const PASSWORD = 'correct horse 42';

const withoutRequestId = (body: Record<string, unknown>) => {
  const { requestId: _requestId, ...rest } = body;

  return rest;
};

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);

  return sorted[Math.floor(sorted.length / 2)];
};

const timeLogin = async (email: string, password: string) => {
  const started = performance.now();
  await postAuth('/login', { email, password }, freshIp());

  return performance.now() - started;
};

beforeEach(() => {
  authMailbox.clear();
});

describe('email login', () => {
  it('signs in with the right password, also with different case and spaces in the email', async () => {
    const email = uniqueEmail();
    const created = await signUpFully(email, PASSWORD);

    const login = await postAuth(
      '/login',
      { email: `  ${email.toUpperCase()} `, password: PASSWORD },
      freshIp()
    );

    expect(login.status).toBe(200);
    expect(login.body.data.status).toBe('signed_in');
    expect(login.body.data.user._id).toBe(created.body.data.user._id);

    const me = await anonymous()
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.data.token}`);
    expect(me.status).toBe(200);
  });

  it('treats the password as case-sensitive', async () => {
    const email = uniqueEmail();
    await signUpFully(email, PASSWORD);

    const res = await postAuth('/login', { email, password: PASSWORD.toUpperCase() }, freshIp());

    expect(res.status).toBe(401);
  });

  it('answers wrong password, unknown email and Google-only accounts identically', async () => {
    const withPassword = uniqueEmail();
    const googleOnly = uniqueEmail();
    await signUpFully(withPassword, PASSWORD);
    await googleLogin({ sub: `g-${googleOnly}`, email: googleOnly, email_verified: true });

    const answers = await Promise.all([
      postAuth('/login', { email: withPassword, password: 'wrong password' }, freshIp()),
      postAuth('/login', { email: uniqueEmail('nobody'), password: 'wrong password' }, freshIp()),
      postAuth('/login', { email: googleOnly, password: 'wrong password' }, freshIp()),
    ]);

    for (const answer of answers) {
      expect(answer.status).toBe(401);
      expect(withoutRequestId(answer.body)).toEqual({
        success: false,
        error: 'INVALID_CREDENTIALS',
      });
      expect(Object.keys(answer.headers).sort()).toEqual(Object.keys(answers[0].headers).sort());
    }
  });

  it('takes about the same time for unknown emails, Google-only accounts and wrong passwords', async () => {
    const withPassword = uniqueEmail();
    const googleOnly = uniqueEmail();
    await signUpFully(withPassword, PASSWORD);
    await googleLogin({ sub: `g-${googleOnly}`, email: googleOnly, email_verified: true });
    await timeLogin(uniqueEmail('warmup'), 'x');

    const samples = { wrong: [] as number[], unknown: [] as number[], google: [] as number[] };
    for (let i = 0; i < 7; i += 1) {
      samples.wrong.push(await timeLogin(withPassword, `wrong ${i}`));
      samples.unknown.push(await timeLogin(uniqueEmail('nobody'), `wrong ${i}`));
      samples.google.push(await timeLogin(googleOnly, `wrong ${i}`));
    }

    const medians = [median(samples.wrong), median(samples.unknown), median(samples.google)];
    const spread = Math.max(...medians) - Math.min(...medians);

    // Generous on purpose: CI machines are noisy. Without the dummy hash, the gap is the full hash time.
    expect(spread).toBeLessThan(Math.max(25, Math.max(...medians) * 0.5));
  });

  it('rejects malformed input with a generic answer that names fields, never values', async () => {
    const cases: unknown[] = [
      {},
      { email: 'not-an-email', password: PASSWORD },
      { email: uniqueEmail() },
      { password: PASSWORD },
      { email: { $gt: '' }, password: PASSWORD },
      { email: uniqueEmail(), password: { $ne: null } },
      { email: uniqueEmail(), password: PASSWORD, extra: 'field' },
      { email: `${'a'.repeat(400)}@example.com`, password: PASSWORD },
      { email: uniqueEmail(), password: 'x'.repeat(129) },
      { email: 'ｏr@example.com', password: PASSWORD },
      { email: 'or\u200b@example.com', password: PASSWORD },
    ];

    for (const body of cases) {
      const res = await postAuth('/login', body, freshIp());

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('INVALID_INPUT');
      expect(JSON.stringify(res.body)).not.toContain(PASSWORD);
    }
  });
});

describe('login rate limits', () => {
  it('blocks one email from one IP after five wrong passwords, with growing waits', async () => {
    const email = uniqueEmail();
    await signUpFully(email, PASSWORD);
    const ip = freshIp();

    for (let i = 0; i < 6; i += 1) {
      expect((await postAuth('/login', { email, password: `wrong ${i}` }, ip)).status).toBe(401);
    }

    const blocked = await postAuth('/login', { email, password: PASSWORD }, ip);
    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toBe('RATE_LIMITED');
    expect(blocked.body.details.retryAfterSeconds).toBeGreaterThan(20);
    expect(blocked.body.details.retryAfterSeconds).toBeLessThanOrEqual(30);

    await AuthThrottle.updateMany({}, { $set: { blockedUntil: new Date(Date.now() - 1000) } });
    await postAuth('/login', { email, password: 'wrong again' }, ip);
    const longer = await postAuth('/login', { email, password: PASSWORD }, ip);
    expect(longer.body.details.retryAfterSeconds).toBeGreaterThan(30);
    expect(longer.body.details.retryAfterSeconds).toBeLessThanOrEqual(60);
  });

  it('does not block the same email from another IP, nor another email from the same IP', async () => {
    const email = uniqueEmail();
    const other = uniqueEmail();
    await signUpFully(email, PASSWORD);
    await signUpFully(other, PASSWORD);
    const ip = freshIp();

    for (let i = 0; i < 6; i += 1) {
      await postAuth('/login', { email, password: `wrong ${i}` }, ip);
    }

    expect((await postAuth('/login', { email, password: PASSWORD }, freshIp())).status).toBe(200);
    expect((await postAuth('/login', { email: other, password: PASSWORD }, ip)).status).toBe(200);
  });

  it('keeps the wait in the database, so a server restart does not reset it', async () => {
    const email = uniqueEmail();
    const ip = freshIp();

    for (let i = 0; i < 6; i += 1) {
      await postAuth('/login', { email, password: `wrong ${i}` }, ip);
    }

    const stored = await AuthThrottle.find({ blockedUntil: { $gt: new Date() } }).lean();
    expect(stored.length).toBeGreaterThan(0);
    expect(JSON.stringify(stored)).not.toContain(email);
    expect(JSON.stringify(stored)).not.toContain(ip);

    // The service holds no memory of its own: a fresh check reads the same block from Mongo.
    await expect(assertNotThrottled('login', { ip, email })).rejects.toMatchObject({
      statusCode: 429,
    });
  });

  it('never makes anyone wait longer than 15 minutes', async () => {
    const email = uniqueEmail();
    const ip = freshIp();

    for (let i = 0; i < 20; i += 1) {
      await AuthThrottle.updateMany({}, { $set: { blockedUntil: null } });
      await postAuth('/login', { email, password: `wrong ${i}` }, ip);
    }

    const res = await postAuth('/login', { email, password: 'x' }, ip);
    expect(res.status).toBe(429);
    expect(res.body.details.retryAfterSeconds).toBeLessThanOrEqual(15 * 60);
  });

  it('lets the real owner back in through a password reset while an attacker keeps the email blocked', async () => {
    const email = uniqueEmail();
    await signUpFully(email, PASSWORD);

    for (let i = 0; i < 20; i += 1) {
      await AuthThrottle.updateMany({}, { $set: { blockedUntil: null } });
      await postAuth('/login', { email, password: `attacker ${i}` }, freshIp());
    }

    const ownerIp = freshIp();
    expect((await postAuth('/login', { email, password: PASSWORD }, ownerIp)).status).toBe(429);

    await postAuth('/password/forgot', { email }, ownerIp);
    await vi.waitFor(() => expect(authMailbox.lastCodeFor(email, 'reset')).toBeDefined());
    const reset = await postAuth(
      '/password/reset',
      { email, code: authMailbox.lastCodeFor(email, 'reset')!, password: 'brand new pass 9' },
      ownerIp
    );
    expect(reset.status).toBe(200);

    expect(
      (await postAuth('/login', { email, password: 'brand new pass 9' }, ownerIp)).status
    ).toBe(200);
  });

  it('never blocks Google sign-in, whatever happens to email login', async () => {
    const email = uniqueEmail();
    await googleLogin({ sub: `g-${email}`, email, email_verified: true });

    for (let i = 0; i < 20; i += 1) {
      await AuthThrottle.updateMany({}, { $set: { blockedUntil: null } });
      await postAuth('/login', { email, password: `attacker ${i}` }, freshIp());
    }

    expect((await googleLogin({ sub: `g-${email}`, email, email_verified: true })).status).toBe(
      200
    );
  });

  it('handles a double submit of the same login', async () => {
    const email = uniqueEmail();
    await signUpFully(email, PASSWORD);
    const ip = freshIp();

    const both = await Promise.all([
      postAuth('/login', { email, password: PASSWORD }, ip),
      postAuth('/login', { email, password: PASSWORD }, ip),
    ]);

    expect(both.map(r => r.status)).toEqual([200, 200]);
  });
});
