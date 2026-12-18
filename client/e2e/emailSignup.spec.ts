import { expect, test } from '@playwright/test';

import { closeDb, db, googleSignIn, latestCodeFor, uniqueEmail } from './helpers/stack';
import { expectNotStoredAnywhere, verifyAccount } from './helpers/verify';

const PASSWORD = 'Correct-Horse-42';

test.afterAll(closeDb);

test('signs up with email, enters the code and lands signed in, with the database matching', async ({
  page,
}) => {
  const email = uniqueEmail('or.eydelma');
  const reference = await googleSignIn({
    sub: `g-ref-${email}`,
    email: `ref.${email}`,
    email_verified: true,
    name: 'Ref',
  });

  await page.goto('/login');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.getByRole('button', { name: 'המשך עם אימייל' }).click();
  await page.getByRole('button', { name: 'הרשמה' }).click();

  await expect(page.getByRole('heading', { name: 'יצירת חשבון' })).toBeVisible();
  await page.getByLabel('אימייל').fill(email);
  await expect(page.getByLabel('שם')).toHaveValue('or');
  await page.getByLabel('סיסמה', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'הצג סיסמה' }).click();
  await expect(page.getByLabel('סיסמה', { exact: true })).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'המשך' }).click();

  await expect(page.getByRole('heading', { name: 'בדוק את האימייל' })).toBeVisible();
  expect(await (await db()).collection('users').countDocuments({ email })).toBe(0);
  const pending = await (await db()).collection('auth_codes').findOne({ email, purpose: 'signup' });
  expect(pending?.pendingSignup.passwordHash).toMatch(/^\$argon2id\$/);

  const code = await latestCodeFor(email);
  expect(JSON.stringify(pending)).not.toContain(code);
  await page.getByTestId('code-digit-0').focus();
  await page.keyboard.type(code);

  await page.waitForURL(/\/overview/);
  await verifyAccount(page, {
    email,
    hasPassword: true,
    providers: [],
    sameShapeAs: reference.user._id,
  });
  const user = await (await db()).collection('users').findOne({ email });
  expect(user).toMatchObject({ name: 'or' });
  await expectNotStoredAnywhere(PASSWORD);
  await expectNotStoredAnywhere(code);
});

test('an email that already has a Google account asks first, then adds the password to the same user', async ({
  page,
}) => {
  const email = uniqueEmail('google.user');
  const google = await googleSignIn({
    sub: `g-${email}`,
    email,
    email_verified: true,
    name: 'Noa',
  });

  await page.goto('/login?flow=signup');
  await page.getByLabel('אימייל').fill(email);
  await page.getByLabel('סיסמה', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'המשך' }).click();
  await page.getByTestId('code-digit-0').focus();
  await page.keyboard.type(await latestCodeFor(email));

  await expect(page.getByRole('heading', { name: 'כבר יש לך חשבון Lyra' })).toBeVisible();
  expect(
    (await (await db()).collection('users').findOne({ email }))!.auth?.passwordHash
  ).toBeUndefined();

  await page.getByRole('button', { name: 'כן, הוסף סיסמה' }).click();
  await page.waitForURL(/\/overview/);

  const user = await verifyAccount(page, { email, hasPassword: true, providers: ['google'] });
  expect(user._id.toString()).toBe(google.user._id);
});

test('an email that already has a Google account can decline, and nothing changes', async ({
  page,
}) => {
  const email = uniqueEmail('google.decline');
  await googleSignIn({ sub: `g-${email}`, email, email_verified: true, name: 'Noa' });

  await page.goto('/login?flow=signup');
  await page.getByLabel('אימייל').fill(email);
  await page.getByLabel('סיסמה', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'המשך' }).click();
  await page.getByTestId('code-digit-0').focus();
  await page.keyboard.type(await latestCodeFor(email));

  await page.getByRole('button', { name: /^לא/ }).click();
  await expect(page).not.toHaveURL(/\/overview/);
  await verifyAccount(null, { email, hasPassword: false, providers: ['google'] });
  await expectNotStoredAnywhere(PASSWORD);
});
