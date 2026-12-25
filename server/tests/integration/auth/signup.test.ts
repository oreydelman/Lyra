import jwt from 'jsonwebtoken';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AuthCode from '../../../src/models/AuthCode';
import Category from '../../../src/models/Category';
import User from '../../../src/models/User';
import Workspace from '../../../src/models/Workspace';
import WorkspaceMember from '../../../src/models/WorkspaceMember';
import { anonymous } from '../helpers/api';
import {
  allowResendNow,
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

beforeEach(() => {
  authMailbox.clear();
});

describe('email signup', () => {
  it('creates no user until the code is entered, then exactly one user with a workspace and defaults', async () => {
    const email = uniqueEmail();
    const ip = freshIp();

    const start = await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip);

    expect(start.status).toBe(200);
    expect(start.body.data).toEqual({
      status: 'code_sent',
      expiresInSeconds: 600,
      resendInSeconds: 60,
    });
    expect(await User.countDocuments({ email })).toBe(0);

    const code = authMailbox.lastCodeFor(email, 'signup')!;
    expect(code).toMatch(/^\d{6}$/);

    const verify = await postAuth('/signup/verify', { email, code }, ip);

    expect(verify.status).toBe(200);
    expect(verify.body.data.status).toBe('signed_in');
    expect(verify.body.data.user).toMatchObject({ email, name: 'Or', hasPassword: true });
    expect(await User.countDocuments({ email })).toBe(1);

    const user = await User.findOne({ email }).lean();
    const memberships = await WorkspaceMember.find({ userId: user!._id }).lean();
    expect(memberships).toHaveLength(1);
    expect(
      await Workspace.countDocuments({ _id: memberships[0].workspaceId, type: 'personal' })
    ).toBe(1);
    expect(
      await Category.countDocuments({ workspaceId: memberships[0].workspaceId })
    ).toBeGreaterThan(0);
    expect(await AuthCode.countDocuments({ email })).toBe(0);
  });

  it('stores the pending password only as an argon2id hash, never in clear text', async () => {
    const email = uniqueEmail();
    await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, freshIp());

    const pending = await AuthCode.findOne({ email }).lean();

    expect(pending!.pendingSignup!.passwordHash).toMatch(/^\$argon2id\$/);
    expect(JSON.stringify(pending)).not.toContain(PASSWORD);
    expect(pending!.codeHash).not.toContain(authMailbox.lastCodeFor(email)!);
  });

  it('signs the user in with the same token shape Google sign-in uses, and /me accepts it', async () => {
    const email = uniqueEmail();
    const res = await signUpFully(email, PASSWORD);
    const token = res.body.data.token as string;
    const claims = jwt.decode(token) as Record<string, unknown>;

    expect(Object.keys(claims).sort()).toEqual([
      'aud',
      'exp',
      'iat',
      'iss',
      'role',
      'sub',
      'userId',
    ]);
    expect(claims.sub).toBe(claims.userId);
    expect(res.body.data.showTerms).toBe(true);

    const google = await googleLogin({
      sub: `g-${email}`,
      email: uniqueEmail('g'),
      email_verified: true,
    });
    const googleClaims = jwt.decode(google.body.token) as Record<string, unknown>;
    expect(Object.keys(googleClaims).sort()).toEqual(Object.keys(claims).sort());
    expect((googleClaims.exp as number) - (googleClaims.iat as number)).toBe(
      (claims.exp as number) - (claims.iat as number)
    );

    const me = await anonymous().get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe(email);

    const tampered = `${token.slice(0, -2)}${token.endsWith('a') ? 'bb' : 'aa'}`;
    const rejected = await anonymous()
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tampered}`);
    expect(rejected.status).toBe(401);
  });

  it('never returns the password hash in any response', async () => {
    const email = uniqueEmail();
    const res = await signUpFully(email, PASSWORD);

    expect(JSON.stringify(res.body)).not.toMatch(/argon2|passwordHash/);
  });

  it('rejects a wrong code, then accepts the right one, and counts attempts left', async () => {
    const email = uniqueEmail();
    const ip = freshIp();
    await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip);
    const code = authMailbox.lastCodeFor(email)!;
    const wrong = code === '000000' ? '111111' : '000000';

    const first = await postAuth('/signup/verify', { email, code: wrong }, ip);
    expect(first.status).toBe(400);
    expect(first.body.error).toBe('INVALID_CODE');
    expect(first.body.details).toEqual({ attemptsLeft: 4 });

    const right = await postAuth('/signup/verify', { email, code }, ip);
    expect(right.body.data.status).toBe('signed_in');
  });

  it('locks the code after five wrong tries, even when the right code comes next', async () => {
    const email = uniqueEmail();
    const ip = freshIp();
    await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip);
    const code = authMailbox.lastCodeFor(email)!;
    const wrong = code === '000000' ? '111111' : '000000';

    const answers = [];
    for (let i = 0; i < 5; i += 1) {
      answers.push((await postAuth('/signup/verify', { email, code: wrong }, ip)).body);
    }

    expect(answers.slice(0, 4).map(a => a.details.attemptsLeft)).toEqual([4, 3, 2, 1]);
    expect(answers[4].error).toBe('TOO_MANY_ATTEMPTS');

    const right = await postAuth('/signup/verify', { email, code }, ip);
    expect(right.status).toBe(400);
    expect(right.body.error).toBe('TOO_MANY_ATTEMPTS');
    expect(await User.countDocuments({ email })).toBe(0);
  });

  it('rejects an expired code the same way as a wrong one', async () => {
    const email = uniqueEmail();
    const ip = freshIp();
    await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip);
    const code = authMailbox.lastCodeFor(email)!;
    await expireCode('signup', email);

    const res = await postAuth('/signup/verify', { email, code }, ip);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('INVALID_CODE');
    expect(await User.countDocuments({ email })).toBe(0);
  });

  it('rejects a code that was sent to a different email', async () => {
    const email = uniqueEmail();
    const other = uniqueEmail();
    const ip = freshIp();
    await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip);
    await postAuth('/signup', { email: other, name: 'Other', password: PASSWORD }, ip);

    const res = await postAuth(
      '/signup/verify',
      { email: other, code: authMailbox.lastCodeFor(email)! },
      ip
    );

    // Two random codes can match by chance (1 in a million); the hash binds the code to its email.
    if (authMailbox.lastCodeFor(email) !== authMailbox.lastCodeFor(other)) {
      expect(res.body.error).toBe('INVALID_CODE');
    }
  });

  it('rejects a used code', async () => {
    const email = uniqueEmail();
    const ip = freshIp();
    await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip);
    const code = authMailbox.lastCodeFor(email)!;
    await postAuth('/signup/verify', { email, code }, ip);

    const again = await postAuth('/signup/verify', { email, code }, ip);

    expect(again.status).toBe(400);
    expect(await User.countDocuments({ email })).toBe(1);
  });

  it('enforces a resend cooldown with a "try again in N seconds" answer', async () => {
    const email = uniqueEmail();
    const ip = freshIp();
    await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip);

    const resend = await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip);

    expect(resend.status).toBe(429);
    expect(resend.body.error).toBe('RATE_LIMITED');
    expect(resend.body.details.retryAfterSeconds).toBeGreaterThan(0);
    expect(resend.body.details.retryAfterSeconds).toBeLessThanOrEqual(60);
    expect(resend.headers['retry-after']).toBe(String(resend.body.details.retryAfterSeconds));
  });

  it('invalidates the old code when a new one is sent', async () => {
    const email = uniqueEmail();
    const ip = freshIp();
    await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip);
    const oldCode = authMailbox.lastCodeFor(email)!;
    await allowResendNow('signup', email);
    await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip);
    const newCode = authMailbox.lastCodeFor(email)!;

    if (oldCode !== newCode) {
      const stale = await postAuth('/signup/verify', { email, code: oldCode }, ip);
      expect(stale.body.error).toBe('INVALID_CODE');
    }

    const fresh = await postAuth('/signup/verify', { email, code: newCode }, ip);
    expect(fresh.body.data.status).toBe('signed_in');
  });

  it('shows a retry state and leaves nothing behind when the email cannot be sent', async () => {
    const email = uniqueEmail();
    authMailbox.failNext = true;

    const res = await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, freshIp());

    expect(res.status).toBe(503);
    expect(res.body.error).toBe('EMAIL_SEND_FAILED');
    expect(await AuthCode.countDocuments({ email })).toBe(0);

    const retry = await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, freshIp());
    expect(retry.status).toBe(200);
  });

  it('creates exactly one user when the same code is verified twice at once', async () => {
    const email = uniqueEmail();
    const ip = freshIp();
    await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip);
    const code = authMailbox.lastCodeFor(email)!;

    const results = await Promise.all([
      postAuth('/signup/verify', { email, code }, ip),
      postAuth('/signup/verify', { email, code }, ip),
      postAuth('/signup/verify', { email, code }, ip),
    ]);

    expect(results.filter(r => r.body.data?.status === 'signed_in')).toHaveLength(1);
    expect(await User.countDocuments({ email })).toBe(1);
  });

  it('keeps one pending signup when two signups for the same email arrive at once', async () => {
    const email = uniqueEmail();

    const results = await Promise.all([
      postAuth('/signup', { email, name: 'A', password: PASSWORD }, freshIp()),
      postAuth('/signup', { email, name: 'B', password: PASSWORD }, freshIp()),
    ]);

    expect(results.map(r => r.status).sort()).toEqual(expect.arrayContaining([200]));
    expect(await AuthCode.countDocuments({ purpose: 'signup', email })).toBe(1);

    const verify = await postAuth(
      '/signup/verify',
      { email, code: authMailbox.lastCodeFor(email)! },
      freshIp()
    );
    expect(verify.body.data.status).toBe('signed_in');
    expect(await User.countDocuments({ email })).toBe(1);
  });

  it('suggests nothing about the account when the email already belongs to someone', async () => {
    const existing = uniqueEmail();
    const fresh = uniqueEmail();
    await googleLogin({ sub: `g-${existing}`, email: existing, email_verified: true });

    const a = await postAuth(
      '/signup',
      { email: existing, name: 'X', password: PASSWORD },
      freshIp()
    );
    const b = await postAuth('/signup', { email: fresh, name: 'X', password: PASSWORD }, freshIp());

    expect(a.status).toBe(b.status);
    expect(a.body.data).toEqual(b.body.data);
  });
});

describe('signup with an email that already has a Google account (screen 08)', () => {
  const startAndVerify = async (email: string, password: string, ip: string) => {
    await postAuth('/signup', { email, name: 'Someone', password }, ip);
    const code = authMailbox.lastCodeFor(email)!;
    const verify = await postAuth('/signup/verify', { email, code }, ip);

    return { code, verify };
  };

  it('asks only after a correct code, and attaches the password to the same user on yes', async () => {
    const email = uniqueEmail();
    const google = await googleLogin({
      sub: `g-${email}`,
      email,
      email_verified: true,
      name: 'Or',
    });
    const userId = google.body.user._id;
    const ip = freshIp();

    const { code, verify } = await startAndVerify(email, PASSWORD, ip);

    expect(verify.body.data).toEqual({
      status: 'existing_account',
      hasGoogle: true,
      hasPassword: false,
    });
    expect(verify.body.data.token).toBeUndefined();

    const link = await postAuth('/signup/link', { email, code, attachPassword: true }, ip);

    expect(link.body.data.status).toBe('signed_in');
    expect(link.body.data.user._id).toBe(userId);
    expect(await User.countDocuments({ email })).toBe(1);

    const login = await postAuth('/login', { email, password: PASSWORD }, freshIp());
    expect(login.body.data.user._id).toBe(userId);

    const googleAgain = await googleLogin({ sub: `g-${email}`, email, email_verified: true });
    expect(googleAgain.body.user._id).toBe(userId);
  });

  it('leaves the account untouched on no', async () => {
    const email = uniqueEmail();
    await googleLogin({ sub: `g-${email}`, email, email_verified: true });
    const ip = freshIp();
    const { code } = await startAndVerify(email, PASSWORD, ip);

    const link = await postAuth('/signup/link', { email, code, attachPassword: false }, ip);

    expect(link.body.data).toEqual({ status: 'declined' });
    expect((await userWithHash(email))!.auth?.passwordHash).toBeUndefined();
    expect((await postAuth('/login', { email, password: PASSWORD }, freshIp())).status).toBe(401);
  });

  it('refuses the link call before the code was verified', async () => {
    const email = uniqueEmail();
    await googleLogin({ sub: `g-${email}`, email, email_verified: true });
    const ip = freshIp();
    await postAuth('/signup', { email, name: 'X', password: PASSWORD }, ip);
    const code = authMailbox.lastCodeFor(email)!;

    const link = await postAuth('/signup/link', { email, code, attachPassword: true }, ip);

    expect(link.status).toBe(400);
    expect((await userWithHash(email))!.auth?.passwordHash).toBeUndefined();
  });

  it('cannot reuse the code after the choice was made', async () => {
    const email = uniqueEmail();
    await googleLogin({ sub: `g-${email}`, email, email_verified: true });
    const ip = freshIp();
    const { code } = await startAndVerify(email, PASSWORD, ip);
    await postAuth('/signup/link', { email, code, attachPassword: false }, ip);

    const again = await postAuth('/signup/link', { email, code, attachPassword: true }, ip);

    expect(again.status).toBe(400);
    expect((await userWithHash(email))!.auth?.passwordHash).toBeUndefined();
  });
});

describe('account takeover attempts', () => {
  it('an attacker who signs up first with a victim email gains nothing without the code', async () => {
    const victim = uniqueEmail('victim');
    const attackerIp = freshIp();
    await postAuth(
      '/signup',
      { email: victim, name: 'Attacker', password: 'attacker-pass-1' },
      attackerIp
    );

    expect(await User.countDocuments({ email: victim })).toBe(0);

    const google = await googleLogin({
      sub: `g-${victim}`,
      email: victim,
      email_verified: true,
      name: 'Victim',
    });
    expect(google.status).toBe(200);

    const stored = await userWithHash(victim);
    expect(stored!.name).toBe('Victim');
    expect(stored!.auth?.passwordHash).toBeUndefined();

    const attackerLogin = await postAuth(
      '/login',
      { email: victim, password: 'attacker-pass-1' },
      attackerIp
    );
    expect(attackerLogin.status).toBe(401);
  });

  it('a guessed code cannot finish an attacker signup: five tries, then the code is dead', async () => {
    const victim = uniqueEmail('victim');
    const ip = freshIp();
    await postAuth('/signup', { email: victim, name: 'Attacker', password: 'attacker-pass-1' }, ip);

    for (const guess of ['000000', '111111', '222222', '333333', '444444', '555555']) {
      await postAuth('/signup/verify', { email: victim, code: guess }, ip);
    }

    expect(await User.countDocuments({ email: victim })).toBe(0);
  });

  it('a concurrent Google signup and email verify for the same address leave exactly one user', async () => {
    const email = uniqueEmail();
    const ip = freshIp();
    await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip);
    const code = authMailbox.lastCodeFor(email)!;

    const [verify, google] = await Promise.all([
      postAuth('/signup/verify', { email, code }, ip),
      googleLogin({ sub: `g-${email}`, email, email_verified: true }),
    ]);

    expect(await User.countDocuments({ email })).toBe(1);
    expect(google.status).toBe(200);
    expect(['signed_in', 'existing_account']).toContain(verify.body.data.status);
  });
});
