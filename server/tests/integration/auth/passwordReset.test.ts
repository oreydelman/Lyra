import { beforeEach, describe, expect, it, vi } from 'vitest';

import AuthCode from '../../../src/models/AuthCode';
import { requestPasswordReset } from '../../../src/services/passwordAuthService';
import {
  authMailbox,
  expireCode,
  freshIp,
  googleLogin,
  postAuth,
  signUpFully,
  uniqueEmail,
  userWithHash,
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
const NEW_PASSWORD = 'a whole new one 7';

const withoutRequestId = (body: Record<string, unknown>) => {
  const { requestId: _requestId, ...rest } = body;

  return rest;
};

const forgotAndWait = async (email: string, ip = freshIp()) => {
  const { delivery } = await requestPasswordReset(email, { ip, locale: 'he' });
  await delivery;
};

beforeEach(() => {
  authMailbox.clear();
});

describe('forgot password', () => {
  it('answers identically for existing and unknown emails, and emails only real accounts', async () => {
    const existing = uniqueEmail();
    const unknown = uniqueEmail('nobody');
    await signUpFully(existing, PASSWORD);
    authMailbox.clear();

    const a = await postAuth('/password/forgot', { email: existing }, freshIp());
    const b = await postAuth('/password/forgot', { email: unknown }, freshIp());

    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
    expect(withoutRequestId(a.body)).toEqual(withoutRequestId(b.body));
    expect(a.body.data).toEqual({
      status: 'code_sent_if_exists',
      expiresInSeconds: 600,
      resendInSeconds: 60,
    });

    await vi.waitFor(() => expect(authMailbox.lastCodeFor(existing, 'reset')).toBeDefined());
    await vi.waitFor(async () => expect(await AuthCode.countDocuments({ email: unknown })).toBe(1));
    expect(authMailbox.lastCodeFor(unknown)).toBeUndefined();
  });

  it('answers before any lookup, so timing does not depend on the account', async () => {
    const existing = uniqueEmail();
    await signUpFully(existing, PASSWORD);

    const time = async (email: string) => {
      const started = performance.now();
      await postAuth('/password/forgot', { email }, freshIp());

      return performance.now() - started;
    };

    const known: number[] = [];
    const unknown: number[] = [];
    for (let i = 0; i < 5; i += 1) {
      await AuthCode.deleteMany({});
      known.push(await time(existing));
      unknown.push(await time(uniqueEmail('nobody')));
    }

    const med = (v: number[]) => [...v].sort((x, y) => x - y)[2];
    expect(Math.abs(med(known) - med(unknown))).toBeLessThan(
      Math.max(25, Math.max(med(known), med(unknown)) * 0.5)
    );
  });

  it('treats wrong codes the same for unknown emails as for real ones', async () => {
    const existing = uniqueEmail();
    const unknown = uniqueEmail('nobody');
    await signUpFully(existing, PASSWORD);
    await forgotAndWait(existing);
    await forgotAndWait(unknown);
    const ip = freshIp();

    for (let i = 0; i < 5; i += 1) {
      const real = await postAuth(
        '/password/reset',
        { email: existing, code: '000000', password: NEW_PASSWORD },
        ip
      );
      const fake = await postAuth(
        '/password/reset',
        { email: unknown, code: '000000', password: NEW_PASSWORD },
        ip
      );

      if (authMailbox.lastCodeFor(existing) !== '000000') {
        expect(withoutRequestId(real.body)).toEqual(withoutRequestId(fake.body));
      }
    }
  });
});

describe('reset password', () => {
  it('sets the new password, signs in, and the old password stops working', async () => {
    const email = uniqueEmail();
    const created = await signUpFully(email, PASSWORD);
    await forgotAndWait(email);
    const ip = freshIp();

    const reset = await postAuth(
      '/password/reset',
      { email, code: authMailbox.lastCodeFor(email, 'reset')!, password: NEW_PASSWORD },
      ip
    );

    expect(reset.status).toBe(200);
    expect(reset.body.data.status).toBe('signed_in');
    expect(reset.body.data.user._id).toBe(created.body.data.user._id);
    expect((await postAuth('/login', { email, password: PASSWORD }, freshIp())).status).toBe(401);
    expect((await postAuth('/login', { email, password: NEW_PASSWORD }, freshIp())).status).toBe(
      200
    );
  });

  it('adds a password to a Google-only account without breaking Google sign-in', async () => {
    const email = uniqueEmail();
    const google = await googleLogin({ sub: `g-${email}`, email, email_verified: true });
    await forgotAndWait(email);

    const reset = await postAuth(
      '/password/reset',
      { email, code: authMailbox.lastCodeFor(email, 'reset')!, password: NEW_PASSWORD },
      freshIp()
    );

    expect(reset.body.data.user._id).toBe(google.body.user._id);
    expect(reset.body.data.user.hasPassword).toBe(true);

    const again = await googleLogin({ sub: `g-${email}`, email, email_verified: true });
    expect(again.body.user._id).toBe(google.body.user._id);
    expect(
      (await postAuth('/login', { email, password: NEW_PASSWORD }, freshIp())).body.data.user._id
    ).toBe(google.body.user._id);
  });

  it('rejects an expired code, a reused code and five wrong tries', async () => {
    const email = uniqueEmail();
    await signUpFully(email, PASSWORD);
    await forgotAndWait(email);
    const code = authMailbox.lastCodeFor(email, 'reset')!;
    await expireCode('reset', email);

    const expired = await postAuth(
      '/password/reset',
      { email, code, password: NEW_PASSWORD },
      freshIp()
    );
    expect(expired.body.error).toBe('INVALID_CODE');

    await AuthCode.deleteMany({ email });
    await forgotAndWait(email);
    const fresh = authMailbox.lastCodeFor(email, 'reset')!;
    const ip = freshIp();
    const wrong = fresh === '000000' ? '111111' : '000000';

    for (let i = 0; i < 5; i += 1) {
      await postAuth('/password/reset', { email, code: wrong, password: NEW_PASSWORD }, ip);
    }

    const afterLock = await postAuth(
      '/password/reset',
      { email, code: fresh, password: NEW_PASSWORD },
      ip
    );
    expect(afterLock.body.error).toBe('TOO_MANY_ATTEMPTS');
    expect((await postAuth('/login', { email, password: PASSWORD }, freshIp())).status).toBe(200);
  });

  it('cannot use one reset code twice, even at the same moment', async () => {
    const email = uniqueEmail();
    await signUpFully(email, PASSWORD);
    await forgotAndWait(email);
    const code = authMailbox.lastCodeFor(email, 'reset')!;

    const results = await Promise.all([
      postAuth('/password/reset', { email, code, password: 'first new pass 1' }, freshIp()),
      postAuth('/password/reset', { email, code, password: 'second new pass 2' }, freshIp()),
    ]);

    expect(results.filter(r => r.status === 200)).toHaveLength(1);
  });

  it('rejects a password that is too short or equal to the email', async () => {
    const email = uniqueEmail();
    await signUpFully(email, PASSWORD);
    await forgotAndWait(email);
    const code = authMailbox.lastCodeFor(email, 'reset')!;

    const short = await postAuth('/password/reset', { email, code, password: 'short' }, freshIp());
    expect(short.body.details.fields).toEqual([
      { field: 'password', rule: 'auth.validation.passwordTooShort' },
    ]);

    const same = await postAuth(
      '/password/reset',
      { email, code, password: email.toUpperCase() },
      freshIp()
    );
    expect(same.body.details.fields).toEqual([
      { field: 'password', rule: 'auth.validation.passwordIsEmail' },
    ]);
  });

  it('rate-limits repeated reset requests per email', async () => {
    const email = uniqueEmail();
    const results = [];

    for (let i = 0; i < 8; i += 1) {
      results.push((await postAuth('/password/forgot', { email }, freshIp())).status);
    }

    expect(results.slice(0, 5)).toEqual([200, 200, 200, 200, 200]);
    expect(results).toContain(429);
  });

  it('never stores or returns the new password in clear text', async () => {
    const email = uniqueEmail();
    await signUpFully(email, PASSWORD);
    await forgotAndWait(email);

    const reset = await postAuth(
      '/password/reset',
      { email, code: authMailbox.lastCodeFor(email, 'reset')!, password: NEW_PASSWORD },
      freshIp()
    );

    expect(JSON.stringify(reset.body)).not.toContain(NEW_PASSWORD);
    expect((await userWithHash(email))!.auth!.passwordHash).toMatch(/^\$argon2id\$/);
  });
});
