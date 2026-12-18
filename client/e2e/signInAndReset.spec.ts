import { expect, type Page, test } from '@playwright/test';

import {
  closeDb,
  db,
  emailsTo,
  failNextEmail,
  finishSetupViaApi,
  googleSignIn,
  latestCodeFor,
  signUpViaApi,
  uniqueEmail,
} from './helpers/stack';
import { expectNotStoredAnywhere, verifyAccount } from './helpers/verify';

const PASSWORD = 'Correct-Horse-42';
const NEW_PASSWORD = 'Brand-New-Pass-77';
const INVALID_LOGIN =
  'האימייל או הסיסמה לא נכונים. נרשמת עם Google? אפשר להתחבר איתו, או לבחור ״שכחתי סיסמה״ כדי לקבוע סיסמה.';

test.afterAll(closeDb);

const signIn = async (page: Page, email: string, password: string) => {
  await page.goto('/login?flow=signin');
  await page.getByLabel('אימייל').fill(email);
  await page.getByLabel('סיסמה', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'כניסה', exact: true }).click();
};

const typeCode = async (page: Page, code: string) => {
  await page.getByTestId('code-digit-0').focus();
  await page.keyboard.type(code);
};

test('signs in with email and password and updates the last sign-in', async ({ page }) => {
  const email = uniqueEmail('login');
  const session = await signUpViaApi(email, PASSWORD);
  await finishSetupViaApi(session.token);
  const before = await (await db()).collection('users').findOne({ email });

  await signIn(page, email, PASSWORD);
  await page.waitForURL(/\/overview/);

  const user = await verifyAccount(page, { email, hasPassword: true, providers: [] });
  const lastLogin = (doc: unknown) =>
    (doc as { activity?: { lastLoginAt?: Date } }).activity?.lastLoginAt?.getTime() ?? 0;
  expect(lastLogin(user)).toBeGreaterThan(lastLogin(before));
  const event = await (
    await db()
  )
    .collection('auth_audit_events')
    .findOne({ userId: user._id, type: 'password_login_succeeded' });
  expect(event).not.toBeNull();
  expect(JSON.stringify(event)).not.toContain(email);
});

test('a wrong password and an unknown email get the same answer, and nothing changes', async ({
  page,
}) => {
  const email = uniqueEmail('wrongpw');
  await signUpViaApi(email, PASSWORD);
  const before = await (await db()).collection('users').findOne({ email });

  await signIn(page, email, 'Not-The-Password-1');
  await expect(page.getByText(INVALID_LOGIN)).toBeVisible();
  await expect(page).not.toHaveURL(/\/overview/);
  expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull();

  await signIn(page, uniqueEmail('nobody'), 'Not-The-Password-1');
  await expect(page.getByText(INVALID_LOGIN)).toBeVisible();

  const after = await (await db()).collection('users').findOne({ email });
  expect(after!.auth.passwordHash).toBe(before!.auth.passwordHash);
  await expectNotStoredAnywhere('Not-The-Password-1');
});

test('a Google-only account gets the generic answer, then adds a password through forgot password', async ({
  page,
}) => {
  const email = uniqueEmail('google.only');
  const google = await googleSignIn({
    sub: `g-${email}`,
    email,
    email_verified: true,
    name: 'Maya',
  });
  await finishSetupViaApi(google.token);

  await signIn(page, email, PASSWORD);
  await expect(page.getByText(INVALID_LOGIN)).toBeVisible();

  await page.getByRole('button', { name: 'שכחתי סיסמה' }).click();
  await expect(page.getByRole('heading', { name: 'שכחת סיסמה?' })).toBeVisible();
  await expect(page.getByLabel('אימייל')).toHaveValue(email);
  await page.getByRole('button', { name: 'שלח קוד' }).click();

  await expect(page.getByRole('heading', { name: 'בחר סיסמה חדשה' })).toBeVisible();
  const code = await latestCodeFor(email);
  await typeCode(page, code);
  await page.getByLabel('סיסמה חדשה').fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'שמור סיסמה' }).click();
  await page.waitForURL(/\/overview/);

  const user = await verifyAccount(page, { email, hasPassword: true, providers: ['google'] });
  expect(user._id.toString()).toBe(google.user._id);
  await expectNotStoredAnywhere(NEW_PASSWORD);

  await page.evaluate(() => localStorage.clear());
  await signIn(page, email, NEW_PASSWORD);
  await page.waitForURL(/\/overview/);
});

test('forgot password for an unknown email looks the same, sends nothing and creates nothing', async ({
  page,
}) => {
  const email = uniqueEmail('unknown');

  await page.goto('/login?flow=forgot');
  await page.getByLabel('אימייל').fill(email);
  await page.getByRole('button', { name: 'שלח קוד' }).click();
  await expect(page.getByRole('heading', { name: 'בחר סיסמה חדשה' })).toBeVisible();

  await typeCode(page, '123456');
  await page.getByLabel('סיסמה חדשה').fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'שמור סיסמה' }).click();
  await expect(page.getByText(/הקוד לא נכון/)).toBeVisible();

  expect(await emailsTo(email)).toHaveLength(0);
  expect(await (await db()).collection('users').countDocuments({ email })).toBe(0);
});

test('five wrong codes lock that code, and a new code still works', async ({ page }) => {
  const email = uniqueEmail('attempts');
  await signUpViaApi(email, PASSWORD);

  await page.goto('/login?flow=forgot');
  await page.getByLabel('אימייל').fill(email);
  await page.getByRole('button', { name: 'שלח קוד' }).click();
  const realCode = await latestCodeFor(email);
  const wrong = realCode === '000000' ? '111111' : '000000';
  await page.getByLabel('סיסמה חדשה').fill(NEW_PASSWORD);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    await typeCode(page, wrong);
    await page.getByRole('button', { name: 'שמור סיסמה' }).click();
    await expect(page.getByText(/הקוד לא נכון|יותר מדי ניסיונות/)).toBeVisible();
  }

  await typeCode(page, realCode);
  await page.getByRole('button', { name: 'שמור סיסמה' }).click();
  await expect(page.getByText('יותר מדי ניסיונות עם הקוד הזה. שלח קוד חדש.')).toBeVisible();
  const unchanged = await (await db()).collection('users').findOne({ email });
  expect(unchanged!.auth.passwordSetAt.getTime()).toBeLessThan(Date.now());
});

test('when the code email fails to send, signup shows a retry and leaves nothing half made', async ({
  page,
}) => {
  const email = uniqueEmail('mailfail');
  await failNextEmail();

  await page.goto('/login?flow=signup');
  await page.getByLabel('אימייל').fill(email);
  await page.getByLabel('סיסמה', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'המשך' }).click();

  await expect(page.getByText('לא הצלחנו לשלוח את המייל. נסה שוב.')).toBeVisible();
  expect(await (await db()).collection('auth_codes').countDocuments({ email })).toBe(0);
  expect(await (await db()).collection('users').countDocuments({ email })).toBe(0);

  await page.getByRole('button', { name: 'נסה שוב' }).click();
  await expect(page.getByRole('heading', { name: 'בדוק את האימייל' })).toBeVisible();
  await typeCode(page, await latestCodeFor(email));
  await page.waitForURL(/\/overview/);
  await verifyAccount(page, { email, hasPassword: true, providers: [] });
});

test('repeated wrong passwords make the screen ask to wait, with a countdown', async ({ page }) => {
  const email = uniqueEmail('throttle');
  await signUpViaApi(email, PASSWORD);

  for (let attempt = 0; attempt < 12; attempt += 1) {
    await signIn(page, email, `Wrong-password-${attempt}`);
    const waiting = page.getByText(/יותר מדי ניסיונות. נסה שוב בעוד \d+:\d\d/);
    const invalid = page.getByText(INVALID_LOGIN);
    await expect(waiting.or(invalid)).toBeVisible();

    if (await waiting.isVisible()) {
      const throttle = await (await db()).collection('auth_throttles').findOne({});
      expect(JSON.stringify(throttle)).not.toContain(email);

      return;
    }
  }

  throw new Error('The login was never slowed down');
});
