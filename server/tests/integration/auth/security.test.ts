import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestPasswordReset } from '../../../src/services/passwordAuthService';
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

const PASSWORD = 'Sup3r-Secret-Pass!';
const AUTH_PATHS = [
  '/signup',
  '/signup/verify',
  '/signup/link',
  '/login',
  '/password/forgot',
  '/password/reset',
];

let logged: string[] = [];

const captureLogs = () => {
  logged = [];
  for (const method of ['log', 'error', 'warn', 'info', 'debug'] as const) {
    vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
      logged.push(
        args
          .map(arg => (arg instanceof Error ? `${arg.message} ${arg.stack}` : String(arg)))
          .join(' ')
      );
    });
  }
};

beforeEach(() => {
  authMailbox.clear();
  captureLogs();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('nothing secret reaches the logs or the responses', () => {
  it('logs no email, password, code or token across every flow, failures included', async () => {
    const email = uniqueEmail('secret');
    const ip = freshIp();
    const responses: string[] = [];
    const track = (res: { body: unknown }) => responses.push(JSON.stringify(res.body));

    track(await postAuth('/signup', { email, name: 'Or', password: PASSWORD }, ip));
    const code = authMailbox.lastCodeFor(email)!;
    track(
      await postAuth('/signup/verify', { email, code: code === '999999' ? '888888' : '999999' }, ip)
    );
    track(await postAuth('/signup', { email, name: 'Or', password: 'short' }, ip));
    track(await postAuth('/signup', { email, name: 'Or', password: email }, ip));
    const signedIn = await postAuth('/signup/verify', { email, code }, ip);
    track(signedIn);
    track(await postAuth('/login', { email, password: 'wrong-password-1' }, ip));
    track(await postAuth('/login', { email, password: PASSWORD }, ip));
    const { delivery } = await requestPasswordReset(email, { ip, locale: 'en' });
    await delivery;
    const resetCode = authMailbox.lastCodeFor(email, 'reset')!;
    track(
      await postAuth('/password/reset', { email, code: '000000', password: 'Another-Pass-9' }, ip)
    );
    track(
      await postAuth('/password/reset', { email, code: resetCode, password: 'Another-Pass-9' }, ip)
    );
    track(await postAuth('/login', { email: 'not-an-email', password: PASSWORD }, ip));
    await anonymous()
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send(`{"email":"${email}","password":"${PASSWORD}"`);

    const token = signedIn.body.data.token as string;
    const secrets = [email, PASSWORD, code, resetCode, 'Another-Pass-9', 'wrong-password-1', token];
    const allLogs = logged.join('\n');

    for (const secret of secrets) {
      expect(allLogs).not.toContain(secret);
    }

    for (const body of responses) {
      expect(body).not.toContain(PASSWORD);
      expect(body).not.toContain('Another-Pass-9');
      expect(body).not.toMatch(/passwordHash|argon2|codeHash/);
    }
  });

  it('answers malformed JSON with 400 and never echoes or logs the body', async () => {
    const res = await anonymous()
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send(`{"email":"a@b.co","password":"${PASSWORD}`);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Malformed JSON');
    expect(JSON.stringify(res.body)).not.toContain(PASSWORD);
    expect(logged.join('\n')).not.toContain(PASSWORD);
  });

  it('answers a huge payload with 413', async () => {
    const res = await postAuth(
      '/login',
      { email: 'a@b.co', password: 'x'.repeat(300_000) },
      freshIp()
    );

    expect(res.status).toBe(413);
  });

  it('error answers carry no stack, no credentials and no internal details', async () => {
    const res = await postAuth('/login', { email: 'a@b.co', password: PASSWORD }, freshIp());

    expect(Object.keys(res.body).sort()).toEqual(['error', 'requestId', 'success']);
    expect(res.headers['access-control-allow-credentials']).toBeUndefined();
  });
});

describe('hostile input on every auth endpoint', () => {
  const hostileValues: unknown[] = [
    { $gt: '' },
    { $ne: null },
    { $regex: '.*' },
    ['a@b.co'],
    null,
    12345,
    true,
    'a'.repeat(10_000),
    'admin@example.com\u0000',
    'ａdmin@example.com',
    'admin@exаmple.com',
  ];

  it.each(AUTH_PATHS)(
    '%s rejects operator objects, arrays, wrong types and look-alike text',
    async path => {
      for (const value of hostileValues) {
        for (const field of ['email', 'password', 'code', 'name']) {
          const body = {
            email: 'someone@example.com',
            password: PASSWORD,
            code: '123456',
            name: 'X',
            attachPassword: true,
          };
          const res = await postAuth(path, { ...body, [field]: value }, freshIp());

          expect([400, 401, 429]).toContain(res.status);
          expect(res.status).not.toBe(500);
        }
      }
    }
  );

  it.each(AUTH_PATHS)('%s rejects a missing body', async path => {
    const res = await postAuth(path, undefined, freshIp());

    expect(res.status).toBe(400);
  });

  it('does not let an operator object in the email match an existing account', async () => {
    const email = uniqueEmail();
    await signUpFully(email, PASSWORD);

    const res = await postAuth('/login', { email: { $gt: '' }, password: PASSWORD }, freshIp());

    expect(res.status).toBe(400);
    expect(res.body.data).toBeUndefined();
  });
});

describe('cross-origin requests from the web app', () => {
  it('allows the locale header the app sends with every request', async () => {
    const res = await anonymous()
      .options('/api/auth/login')
      .set('Origin', 'http://localhost:3000')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type,authorization,x-app-locale');

    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-headers']).toMatch(/x-app-locale/i);
  });
});

describe('existing ways in keep working', () => {
  it('serves no dev login when DEV_AUTH_BYPASS is off', async () => {
    const res = await anonymous().post('/api/auth/dev-login').send({});

    expect([401, 404]).toContain(res.status);
    expect(res.body.token).toBeUndefined();
  });

  it('keeps the Google login answer shape unchanged', async () => {
    const email = uniqueEmail();
    const res = await googleLogin({ sub: `g-${email}`, email, email_verified: true });

    expect(Object.keys(res.body).sort()).toEqual(['showTerms', 'token', 'user']);
    expect(res.body.user).toMatchObject({ email, hasPassword: false });
  });
});
