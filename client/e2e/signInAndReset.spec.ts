import { expect, type Page, test } from '@playwright/test';

import {
  closeDb,
  db,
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
