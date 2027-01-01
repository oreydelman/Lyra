import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';

import { E2E_JWT_SECRET, E2E_MONGO_URI, E2E_PORTS } from '../stack/ports.mjs';

const requireFromServer = createRequire(path.resolve(process.cwd(), '../server/package.json'));
// eslint-disable-next-line @typescript-eslint/no-require-imports
const mongoose = requireFromServer('mongoose') as typeof import('mongoose');

export const API_URL = `http://localhost:${E2E_PORTS.api}`;
const MAIL_URL = `http://127.0.0.1:${E2E_PORTS.mail}`;

let connection: import('mongoose').Connection | undefined;

export const db = async () => {
  connection ??= await mongoose.createConnection(E2E_MONGO_URI).asPromise();

  return connection.db!;
};

export const closeDb = async () => {
  await connection?.close();
  connection = undefined;
};

interface SentEmail {
  to: string[];
  subject: string;
  text: string;
  sentAt: number;
}

export const emailsTo = async (email: string): Promise<SentEmail[]> => {
  const res = await fetch(`${MAIL_URL}/__emails?to=${encodeURIComponent(email)}`);

  return res.json();
};

export const latestCodeFor = async (email: string) => {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const emails = await emailsTo(email);
    const last = emails.at(-1);
    const code = last?.text.match(/\b\d{6}\b/)?.[0];

    if (code) {
      return code;
    }

    await new Promise(resolve => setTimeout(resolve, 100));
  }

  throw new Error('No code email arrived');
};

export const uniqueEmail = (prefix = 'e2e') =>
  `${prefix}.${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}@example.com`;

let ipSequence = 0;

// The API limits sign-in calls by address, and one run makes more of them than one address may.
// Each call from here gets an address of its own, so only the browser's calls count together.
const freshIp = () => {
  ipSequence += 1;

  return `10.0.${Math.floor(ipSequence / 256) % 256}.${ipSequence % 256}`;
};

const fakeGoogleToken = (payload: object) =>
  `e2e-fake-google:${Buffer.from(JSON.stringify(payload)).toString('base64url')}`;

export const googleSignIn = async (payload: {
  sub: string;
  email: string;
  email_verified: boolean;
  name: string;
}) => {
  const res = await fetch(`${API_URL}/api/auth/google-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': freshIp() },
    body: JSON.stringify({ token: fakeGoogleToken(payload) }),
  });

  return (await res.json()) as { token: string; user: { _id: string; email: string } };
};

const postJson = async (url: string, body: object, token?: string) => {
  const res = await fetch(`${API_URL}${url}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Forwarded-For': freshIp(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  return { status: res.status, body: await res.json() };
};

export const signUpViaApi = async (email: string, password: string, name = 'Dana') => {
  await postJson('/api/auth/signup', { email, name, password });
  const code = await latestCodeFor(email);
  const verified = await postJson('/api/auth/signup/verify', { email, code });

  return verified.body.data as { token: string; user: { _id: string } };
};

export const completeOnboardingViaApi = (token: string) =>
  fetch(`${API_URL}/api/users/me`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ hasCompletedOnboarding: true }),
  });

export { E2E_JWT_SECRET };

export const objectId = (id: string) => new mongoose.Types.ObjectId(id);

const patchJson = (url: string, body: object, token: string) =>
  fetch(`${API_URL}${url}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });

/** Takes a new account past the terms, onboarding and consent prompts, as a returning user would be. */
export const finishSetupViaApi = async (token: string) => {
  await postJson('/api/auth/accept-terms', { locale: 'he' }, token);
  await patchJson('/api/users/me', { hasCompletedOnboarding: true, billingDay: 10 }, token);
  await patchJson('/api/users/me/consent', { analyticsConsent: 'rejected' }, token);
  await patchJson('/api/users/me/premium-gift', {}, token);
};

/** Puts a session in the browser the way the app stores one after a sign-in. */
export const openSignedIn = async (
  page: import('@playwright/test').Page,
  token: string,
  path = '/overview'
) => {
  const me = await fetch(`${API_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}`, 'X-Forwarded-For': freshIp() },
  });
  const user = ((await me.json()) as { data: unknown }).data;
  await page.goto('/login');
  await page.evaluate(
    ([storedToken, storedUser]) => {
      localStorage.setItem('token', storedToken);
      localStorage.setItem('user', storedUser);
    },
    [token, JSON.stringify(user)] as const
  );
  await page.goto(path);
};

/**
 * Ends the browser's session. It leaves the app first: a running app without its token gets a 401 on its
 * next request and redirects to the login page, which can cancel the test's own next navigation.
 */
export const endBrowserSession = async (page: import('@playwright/test').Page) => {
  await page.goto('/robots.txt');
  await page.evaluate(() => localStorage.clear());
};

export { postJson };
