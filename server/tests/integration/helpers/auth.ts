import AuthCode from '../../../src/models/AuthCode';
import AuthThrottle from '../../../src/models/AuthThrottle';
import User from '../../../src/models/User';
import { anonymous } from './api';
import { authMailbox, FakeGooglePayload, fakeGoogleToken } from './authFakes';

export * from './authFakes';

let ipSequence = 0;

// Each test gets its own client IP so IP-scoped limits never leak between tests.
export const freshIp = () => {
  ipSequence += 1;

  return `10.${Math.floor(ipSequence / 65536) % 256}.${Math.floor(ipSequence / 256) % 256}.${ipSequence % 256}`;
};

export const postAuth = (path: string, body: unknown, ip: string) =>
  anonymous()
    .post(`/api/auth${path}`)
    .set('X-Forwarded-For', ip)
    .set('X-App-Locale', 'he')
    .send(body as object);

export const signUpFully = async (
  email: string,
  password: string,
  ip = freshIp(),
  name = 'Test'
) => {
  await postAuth('/signup', { email, name, password }, ip);
  const code = authMailbox.lastCodeFor(email, 'signup')!;

  return postAuth('/signup/verify', { email, code }, ip);
};

export const googleLogin = (payload: FakeGooglePayload, ip = freshIp()) =>
  anonymous()
    .post('/api/auth/google-login')
    .set('X-Forwarded-For', ip)
    .send({ token: fakeGoogleToken(payload) });

export const expireCode = (purpose: string, email: string) =>
  AuthCode.updateOne({ purpose, email }, { $set: { expiresAt: new Date(Date.now() - 1000) } });

export const allowResendNow = (purpose: string, email: string) =>
  AuthCode.updateOne({ purpose, email }, { $set: { lastSentAt: new Date(Date.now() - 61_000) } });

export const clearThrottles = () => AuthThrottle.deleteMany({});

export const userWithHash = (email: string) =>
  User.findOne({ email }).select('+auth.passwordHash').lean();

let emailSequence = 0;

export const uniqueEmail = (prefix = 'person') => {
  emailSequence += 1;

  return `${prefix}${emailSequence}-${Math.random().toString(36).slice(2, 8)}@example.com`;
};
