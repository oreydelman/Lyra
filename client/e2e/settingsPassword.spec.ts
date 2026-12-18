import { expect, type Page, test } from '@playwright/test';

import {
  closeDb,
  db,
  emailsTo,
  finishSetupViaApi,
  googleSignIn,
  latestCodeFor,
  openSignedIn,
  sessionTokenIssuedAgo,
  uniqueEmail,
} from './helpers/stack';
import { expectNotStoredAnywhere, verifyAccount } from './helpers/verify';

const NEW_PASSWORD = 'Settings-Pass-55';

test.afterAll(closeDb);

const openSecuritySettings = async (page: Page, name: string) => {
  await page.getByRole('button', { name: 'פתיחת התפריט' }).click();
  await page.getByText(name, { exact: true }).click();
  await page.getByRole('menuitem', { name: 'הגדרות' }).click();
  await expect(page.getByText('התחברות ואבטחה')).toBeVisible();
};

const fillNewPassword = async (page: Page) => {
  await page.getByLabel('סיסמה חדשה').fill(NEW_PASSWORD);
  await page.getByLabel('אימות סיסמה').fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'שמור סיסמה' }).click();
};

const signInWithPassword = async (page: Page, email: string) => {
  await page.evaluate(() => localStorage.clear());
  await page.goto('/login?flow=signin');
  await page.getByLabel('אימייל').fill(email);
  await page.getByLabel('סיסמה', { exact: true }).fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'כניסה', exact: true }).click();
  await page.waitForURL(/\/overview/);
};

test('a Google user who just signed in adds a password in Settings with no code, then signs in with it', async ({
  page,
}) => {
  const email = uniqueEmail('settings.fresh');
  const google = await googleSignIn({
    sub: `g-${email}`,
    email,
    email_verified: true,
    name: 'Maya',
  });
  await finishSetupViaApi(google.token);
  await openSignedIn(page, google.token);

  await openSecuritySettings(page, 'Maya');
  await expect(page.getByText('לא הוגדרה. אפשר להוסיף כדי להתחבר גם בלי Google.')).toBeVisible();
  await expect(page.getByText('מחובר', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'הגדר' }).click();
  await fillNewPassword(page);

  await expect(page.getByText('הוגדרה. אפשר להתחבר גם בלי Google.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'שינוי' })).toBeVisible();
  expect(await emailsTo(email)).toHaveLength(0);
  await verifyAccount(page, { email, hasPassword: true, providers: ['google'] });
  await expectNotStoredAnywhere(NEW_PASSWORD);

  await signInWithPassword(page, email);
  const users = await (await db()).collection('users').find({ email }).toArray();
  expect(users).toHaveLength(1);
});

test('a Google user whose sign-in is old must enter an emailed code before the password is saved', async ({
  page,
}) => {
  const email = uniqueEmail('settings.old');
  const google = await googleSignIn({
    sub: `g-${email}`,
    email,
    email_verified: true,
    name: 'Dana',
  });
  await finishSetupViaApi(google.token);
  const oldToken = sessionTokenIssuedAgo({ _id: google.user._id }, 60 * 60);
  await openSignedIn(page, oldToken);

  await openSecuritySettings(page, 'Dana');
  await page.getByRole('button', { name: 'הגדר' }).click();
  await fillNewPassword(page);

  await expect(page.getByText(/כדי להגן על החשבון, שלחנו קוד אל/)).toBeVisible();
  expect(
    (await (await db()).collection('users').findOne({ email }))!.auth?.passwordHash
  ).toBeUndefined();

  await page.getByTestId('code-digit-0').focus();
  await page.keyboard.type(await latestCodeFor(email));
  await page.getByRole('button', { name: 'שמור סיסמה' }).click();

  await expect(page.getByText('הוגדרה. אפשר להתחבר גם בלי Google.')).toBeVisible();
  await verifyAccount(page, { email, hasPassword: true, providers: ['google'] });
  await signInWithPassword(page, email);
});
