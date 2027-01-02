import { expect, type Page, test } from '@playwright/test';

import { allowPhoneBack, pressPhoneBack } from './helpers/phoneBack';
import {
  closeDb,
  db,
  emailsTo,
  endBrowserSession,
  finishSetupViaApi,
  googleSignIn,
  openSignedIn,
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

const passwordRow = (page: Page) => page.getByRole('button', { name: /^סיסמה/ });

const googleAccount = async (page: Page, label: string) => {
  const email = uniqueEmail(label);
  const google = await googleSignIn({
    sub: `g-${email}`,
    email,
    email_verified: true,
    name: 'Maya',
  });
  await finishSetupViaApi(google.token);
  await openSignedIn(page, google.token);

  return { email, token: google.token };
};

const header = (page: Page, title: string) => page.getByRole('heading', { level: 1, name: title });

const fillNewPassword = async (page: Page) => {
  await expect(page.getByLabel('סיסמה חדשה')).toHaveCSS('text-align', 'right');
  await page.getByLabel('סיסמה חדשה').fill(NEW_PASSWORD);
  await page.getByLabel('אימות סיסמה').fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'שמור סיסמה' }).click();
};

const signInWithPassword = async (page: Page, email: string) => {
  await endBrowserSession(page);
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
  await expect(page.getByText('לא הוגדרה', { exact: true })).toBeVisible();
  await expect(page.getByText('מחובר', { exact: true })).toBeVisible();
  await passwordRow(page).click();
  await expect(page).toHaveURL(/\/settings\/password$/);
  await fillNewPassword(page);

  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.getByText('הוגדרה', { exact: true })).toBeVisible();
  await expect(page.getByText('הסיסמה נשמרה', { exact: true })).toBeVisible();
  expect(await emailsTo(email)).toHaveLength(0);
  await verifyAccount(page, { email, hasPassword: true, providers: ['google'] });
  await expectNotStoredAnywhere(NEW_PASSWORD);

  await signInWithPassword(page, email);
  const users = await (await db()).collection('users').find({ email }).toArray();
  expect(users).toHaveLength(1);
});

test('every Settings row opens its page, and back returns one level with the scroll kept', async ({
  page,
}) => {
  await googleAccount(page, 'settings.rows');
  await openSecuritySettings(page, 'Maya');

  for (const [title, slug] of [
    ['משק בית משותף', 'household'],
    ['חיבור ל-AI', 'connected-apps'],
  ]) {
    await page.getByRole('button', { name: title }).click();
    await expect(page).toHaveURL(new RegExp(`/settings/${slug}$`));
    await expect(header(page, title)).toBeVisible();
    await page.getByRole('button', { name: 'חזרה' }).click();
    await expect(page).toHaveURL(/\/settings$/);
    await expect(header(page, 'הגדרות')).toBeVisible();
  }

  const download = page.getByRole('button', { name: 'הורד' });
  await download.scrollIntoViewIfNeeded();
  const before = await download.boundingBox();
  await page.getByRole('button', { name: 'משק בית משותף' }).evaluate(row => {
    (row as HTMLElement).click();
  });
  await expect(header(page, 'משק בית משותף')).toBeVisible();
  await page.goBack();
  await expect(download).toBeVisible();
  expect((await download.boundingBox())?.y).toBeCloseTo(before?.y ?? 0, 0);

  await page.getByRole('button', { name: 'חזרה' }).click();
  await expect(page).toHaveURL(/\/overview/);
});

test('the language and currency pickers mark the current choice', async ({ page }) => {
  await allowPhoneBack(page);
  await googleAccount(page, 'settings.pickers');
  await openSecuritySettings(page, 'Maya');

  const language = page.getByRole('combobox', { name: /^שפה/ });
  const currency = page.getByRole('combobox', { name: /^מטבע תצוגה/ });

  await language.click();
  await expect(page.getByRole('option', { name: 'עברית' })).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await pressPhoneBack(page);
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(page).toHaveURL(/\/settings$/);

  // An open menu hides the field from role queries, so it is measured first.
  const select = await currency.boundingBox();
  await page.getByText('מטבע תצוגה', { exact: true }).click();
  const menu = await page.getByRole('listbox').boundingBox();
  const overlaps =
    !!menu && !!select && menu.y < select.y + select.height && select.y < menu.y + menu.height;
  expect(overlaps).toBe(false);
  await page.getByRole('option', { name: '$ USD' }).click();
  await expect(currency).toContainText('$ USD');
});

test('a Settings page opens directly by its address, and back goes to Settings', async ({
  page,
}) => {
  await googleAccount(page, 'settings.direct');

  await page.goto('/settings/connected-apps');
  await expect(header(page, 'חיבור ל-AI')).toBeVisible();
  await page.getByRole('button', { name: 'חזרה' }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await page.getByRole('button', { name: 'חזרה' }).click();
  await expect(page).toHaveURL(/\/overview/);

  await page.goto('/settings/password');
  await expect(header(page, 'הגדרת סיסמה')).toBeVisible();
  await page.goto('/settings/nothing-here');
  await expect(page).toHaveURL(/\/settings$/);
});

test.describe('on a desktop', () => {
  test.use({ viewport: { width: 1440, height: 880 }, isMobile: false, hasTouch: false });

  test('sets and then changes a password inside the settings dialog', async ({ page }) => {
    const { email } = await googleAccount(page, 'settings.desktop');

    await page.goto('/settings/password');
    await expect(page).toHaveURL(/\/overview/);
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('הגדרת סיסמה', { exact: true })).toBeVisible();
    await fillNewPassword(page);

    await expect(dialog.getByText('הוגדרה', { exact: true })).toBeVisible();
    await verifyAccount(page, { email, hasPassword: true, providers: ['google'] });
    await passwordRow(page).click();
    await expect(dialog.getByText('שינוי סיסמה', { exact: true })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(1);
    await fillNewPassword(page);
    await expect(dialog.getByText('התחברות ואבטחה')).toBeVisible();
  });
});
