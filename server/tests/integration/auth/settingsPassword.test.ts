import { beforeEach, describe, expect, it, vi } from 'vitest';

import { bearer } from '../../helpers/tokens';
import { anonymous } from '../helpers/api';
import { authMailbox, freshIp, googleLogin, postAuth, uniqueEmail } from '../helpers/auth';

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

const NEW_PASSWORD = 'my settings pass 3';

const elevenMinutesAgo = () => Math.floor(Date.now() / 1000) - 11 * 60;

const signOldToken = async (userId: string) => {
  const jwt = (await import('jsonwebtoken')).default;

  return bearer(
    jwt.sign({ userId, role: 'user', iat: elevenMinutesAgo() }, process.env.JWT_SECRET!, {
      algorithm: 'HS256',
      issuer: process.env.JWT_ISSUER!,
      audience: process.env.JWT_AUDIENCE!,
      expiresIn: '1h',
    })
  );
};

const setPassword = (auth: string, body: object) =>
  anonymous()
    .post('/api/auth/password/set')
    .set('Authorization', auth)
    .set('X-Forwarded-For', freshIp())
    .send(body);

beforeEach(() => {
  authMailbox.clear();
});

describe('set a password from Settings', () => {
  it('lets a freshly signed-in Google user add a password with no code, then sign in by email', async () => {
    const email = uniqueEmail();
    const google = await googleLogin({ sub: `g-${email}`, email, email_verified: true });

    const res = await setPassword(`Bearer ${google.body.token}`, { password: NEW_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.data.user.hasPassword).toBe(true);
    expect(JSON.stringify(res.body)).not.toMatch(/argon2|passwordHash/);

    const login = await postAuth('/login', { email, password: NEW_PASSWORD }, freshIp());
    expect(login.body.data.user._id).toBe(google.body.user._id);
  });

  it('asks for an email code when the sign-in is older than 10 minutes', async () => {
    const email = uniqueEmail();
    const google = await googleLogin({ sub: `g-${email}`, email, email_verified: true });
    const auth = await signOldToken(google.body.user._id);

    const refused = await setPassword(auth, { password: NEW_PASSWORD });
    expect(refused.status).toBe(403);
    expect(refused.body.error).toBe('RECENT_LOGIN_REQUIRED');

    const codeRes = await anonymous()
      .post('/api/auth/password/set/code')
      .set('Authorization', auth)
      .send({});
    expect(codeRes.status).toBe(200);
    const code = authMailbox.lastCodeFor(email, 'set_password')!;

    const wrong = await setPassword(auth, {
      password: NEW_PASSWORD,
      code: code === '000000' ? '111111' : '000000',
    });
    expect(wrong.body.error).toBe('INVALID_CODE');

    const ok = await setPassword(auth, { password: NEW_PASSWORD, code });
    expect(ok.status).toBe(200);
    expect((await postAuth('/login', { email, password: NEW_PASSWORD }, freshIp())).status).toBe(
      200
    );
  });

  it('rejects a password equal to the email and a short one', async () => {
    const email = uniqueEmail();
    const google = await googleLogin({ sub: `g-${email}`, email, email_verified: true });
    const auth = `Bearer ${google.body.token}`;

    const same = await setPassword(auth, { password: email });
    expect(same.body.details.fields[0].rule).toBe('auth.validation.passwordIsEmail');

    const short = await setPassword(auth, { password: 'short' });
    expect(short.body.details.fields[0].rule).toBe('auth.validation.passwordTooShort');
  });

  it('needs a signed-in user', async () => {
    const res = await anonymous().post('/api/auth/password/set').send({ password: NEW_PASSWORD });

    expect(res.status).toBe(401);
  });

  it('changes an existing password the same way', async () => {
    const email = uniqueEmail();
    const google = await googleLogin({ sub: `g-${email}`, email, email_verified: true });
    const auth = `Bearer ${google.body.token}`;
    await setPassword(auth, { password: NEW_PASSWORD });

    const changed = await setPassword(auth, { password: 'changed again 55' });

    expect(changed.status).toBe(200);
    expect((await postAuth('/login', { email, password: NEW_PASSWORD }, freshIp())).status).toBe(
      401
    );
    expect(
      (await postAuth('/login', { email, password: 'changed again 55' }, freshIp())).status
    ).toBe(200);
  });
});
