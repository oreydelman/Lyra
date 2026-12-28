import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { hashAuthCode } from '../../../src/auth/secrets';
import AuthAuditEvent from '../../../src/models/AuthAuditEvent';
import AuthCode from '../../../src/models/AuthCode';
import User from '../../../src/models/User';
import { requestPasswordReset } from '../../../src/services/passwordAuthService';
import { anonymous, asUser } from '../helpers/api';
import {
  authMailbox,
  fakeVerifyIdToken,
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

vi.mock('../../../src/services/emailService', () => ({
  sendDeletionAlert: vi.fn(async () => ({ delivered: true })),
  sendWorkspaceInvitation: vi.fn(async () => ({ delivered: true })),
  sendWorkspaceRemovalNotification: vi.fn(async () => undefined),
}));

vi.mock('google-auth-library', async () => {
  const { fakeVerifyIdToken } = await import('../helpers/authFakes');

  return {
    OAuth2Client: class {
      verifyIdToken = fakeVerifyIdToken;
    },
  };
});

const PASSWORD = 'correct horse 42';

beforeEach(() => {
  authMailbox.clear();
});

describe('edges of the auth flows', () => {
  it('a correct code on a decoy reset (unknown email) changes nothing and creates no user', async () => {
    const email = uniqueEmail('nobody');
    const { delivery } = await requestPasswordReset(email, { ip: freshIp(), locale: 'he' });
    await delivery;
    await AuthCode.updateOne(
      { purpose: 'reset', email },
      { $set: { codeHash: hashAuthCode('reset', email, '123456') } }
    );

    const res = await postAuth(
      '/password/reset',
      { email, code: '123456', password: 'new pass 123' },
      freshIp()
    );

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('INVALID_CODE');
    expect(await User.countDocuments({ email })).toBe(0);
  });

  it('refuses to attach a password when the account was deleted after the code was entered', async () => {
    const email = uniqueEmail();
    await googleLogin({ sub: `g-${email}`, email, email_verified: true });
    const ip = freshIp();
    await postAuth('/signup', { email, name: 'X', password: PASSWORD }, ip);
    const code = authMailbox.lastCodeFor(email)!;
    await postAuth('/signup/verify', { email, code }, ip);
    await User.deleteOne({ email });

    const link = await postAuth('/signup/link', { email, code, attachPassword: true }, ip);

    expect(link.status).toBe(400);
    expect(await User.countDocuments({ email })).toBe(0);
  });

  it('refuses a Settings code request for a user that no longer exists', async () => {
    const res = await asUser(new Types.ObjectId().toString()).post(
      '/api/auth/password/set/code',
      {}
    );

    expect(res.status).toBe(401);
  });

  it('sends the code email in English when the app asks for English', async () => {
    const email = uniqueEmail();

    await anonymous()
      .post('/api/auth/signup')
      .set('X-App-Locale', 'en')
      .set('X-Forwarded-For', freshIp())
      .send({ email, name: 'Or', password: PASSWORD });

    expect(authMailbox.sent.at(-1)).toMatchObject({ to: email, locale: 'en', purpose: 'signup' });
  });

  it('defaults the code email to Hebrew', async () => {
    const email = uniqueEmail();

    await anonymous()
      .post('/api/auth/signup')
      .set('X-Forwarded-For', freshIp())
      .send({ email, name: 'Or', password: PASSWORD });

    expect(authMailbox.sent.at(-1)!.locale).toBe('he');
  });

  it('records terms acceptance for an email user just like a Google user', async () => {
    const email = uniqueEmail();
    const signup = await signUpFully(email, PASSWORD);
    expect(signup.body.data.showTerms).toBe(true);

    const accept = await anonymous()
      .post('/api/auth/accept-terms')
      .set('Authorization', `Bearer ${signup.body.data.token}`)
      .send({ locale: 'he-IL' });

    expect(accept.status).toBe(200);
    const stored = await User.findOne({ email }).lean();
    expect(stored!.consent).toMatchObject({ locale: 'he', version: 'v1.0' });

    const login = await postAuth('/login', { email, password: PASSWORD }, freshIp());
    expect(login.body.data.showTerms).toBe(false);
  });

  it('answers /me with 404 for a deleted user', async () => {
    const res = await asUser(new Types.ObjectId().toString()).get('/api/auth/me');

    expect(res.status).toBe(404);
  });

  it('rejects a Google login without a token, or with a token Google cannot read', async () => {
    const missing = await anonymous().post('/api/auth/google-login').send({});
    expect(missing.status).toBe(400);

    fakeVerifyIdToken.mockResolvedValueOnce({ getPayload: () => undefined as never });
    const unreadable = await anonymous().post('/api/auth/google-login').send({ token: 'whatever' });
    expect(unreadable.status).toBe(401);
  });

  it('treats an onboarding user who signed up by email like any other new user', async () => {
    const signup = await signUpFully(uniqueEmail(), PASSWORD);

    expect(signup.body.data.user.hasCompletedOnboarding).toBe(false);
    expect(signup.body.data.user.analyticsConsent).toBe('pending');
  });

  it('deleting an account removes its pending codes and unlinks its audit trail', async () => {
    const email = uniqueEmail();
    const signup = await signUpFully(email, PASSWORD);
    const userId = signup.body.data.user._id as string;
    const { delivery } = await requestPasswordReset(email, { ip: freshIp(), locale: 'he' });
    await delivery;
    await vi.waitFor(async () =>
      expect(await AuthAuditEvent.countDocuments({ userId })).toBeGreaterThan(0)
    );

    const res = await asUser(userId).delete(`/api/users/${userId}`, { feedback: { locale: 'he' } });

    expect(res.status).toBe(200);
    expect(await AuthCode.countDocuments({ email })).toBe(0);
    expect(await AuthAuditEvent.countDocuments({ userId })).toBe(0);
    expect(await AuthAuditEvent.countDocuments({ userId: null })).toBeGreaterThan(0);
  });
});
