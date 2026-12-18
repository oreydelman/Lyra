import { expect, type Page, test } from '@playwright/test';

import {
  closeDb,
  db,
  finishSetupViaApi,
  googleSignIn,
  latestCodeFor,
  objectId,
  postJson,
  signUpViaApi,
  uniqueEmail,
} from './helpers/stack';
import { verifyAccount } from './helpers/verify';

const PASSWORD = 'Correct-Horse-42';

test.afterAll(closeDb);

const typeCode = async (page: Page, code: string) => {
  await page.getByTestId('code-digit-0').focus();
  await page.keyboard.type(code);
};

/** A ready household owner who invites `invitedEmail`; returns the invite link's path and the shared workspace. */
const inviteToHousehold = async (invitedEmail: string) => {
  const owner = await signUpViaApi(uniqueEmail('owner'), PASSWORD, 'Owner');
  await finishSetupViaApi(owner.token);
  const workspace = await postJson('/api/workspaces', { name: 'הבית שלנו' }, owner.token);
  const workspaceId = workspace.body.data._id as string;
  const invitation = await postJson(
    `/api/workspaces/${workspaceId}/invitations`,
    { invitedEmail },
    owner.token
  );
  expect(invitation.status).toBeLessThan(300);

  return { path: `/invitations/${invitation.body.data.token}`, workspaceId };
};

const expectHouseholdMember = async (email: string, workspaceId: string) => {
  const user = await (await db()).collection('users').findOne({ email });
  const membership = await (
    await db()
  )
    .collection('workspace_members')
    .findOne({ userId: user!._id, workspaceId: objectId(workspaceId) });
  expect(membership).toMatchObject({ role: 'member' });
  const invitation = await (
    await db()
  )
    .collection('workspace_invitations')
    .findOne({ invitedEmail: email });
  expect(invitation).toMatchObject({ status: 'accepted' });
};

test('an invited person with no account signs up with email from the invite and joins the household', async ({
  page,
}) => {
  const email = uniqueEmail('invitee.new');
  const invite = await inviteToHousehold(email);

  await page.goto(invite.path);
  await page.getByRole('button', { name: 'התחבר/י כדי להצטרף' }).click();
  await page.getByRole('button', { name: 'המשך עם אימייל' }).click();
  await page.getByRole('button', { name: 'הרשמה' }).click();
  await page.getByLabel('אימייל').fill(email);
  await page.getByLabel('סיסמה', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'המשך' }).click();
  await typeCode(page, await latestCodeFor(email));

  await page.waitForURL(new RegExp(invite.path));
  await page.getByRole('button', { name: 'הצטרפו למשק הבית' }).click();
  await expect(page).not.toHaveURL(new RegExp(invite.path), { timeout: 15_000 });

  await verifyAccount(page, { email, hasPassword: true, providers: [] });
  await expectHouseholdMember(email, invite.workspaceId);
});

test('an invited person who only has Google adds a password from the invite and joins', async ({
  page,
}) => {
  const email = uniqueEmail('invitee.google');
  const google = await googleSignIn({
    sub: `g-${email}`,
    email,
    email_verified: true,
    name: 'Noa',
  });
  await finishSetupViaApi(google.token);
  const invite = await inviteToHousehold(email);

  await page.goto(invite.path);
  await page.getByRole('button', { name: 'התחבר/י כדי להצטרף' }).click();
  await page.getByRole('button', { name: 'המשך עם אימייל' }).click();
  await page.getByRole('button', { name: 'שכחתי סיסמה' }).click();
  await page.getByLabel('אימייל').fill(email);
  await page.getByRole('button', { name: 'שלח קוד' }).click();
  await typeCode(page, await latestCodeFor(email));
  await page.getByLabel('סיסמה חדשה').fill(PASSWORD);
  await page.getByRole('button', { name: 'שמור סיסמה' }).click();

  await page.waitForURL(new RegExp(invite.path));
  await page.getByRole('button', { name: 'הצטרפו למשק הבית' }).click();
  await expect(page).not.toHaveURL(new RegExp(invite.path), { timeout: 15_000 });

  const user = await verifyAccount(page, { email, hasPassword: true, providers: ['google'] });
  expect(user._id.toString()).toBe(google.user._id);
  await expectHouseholdMember(email, invite.workspaceId);
});

test('first run: when accounts fail to load, the person gets retry, skip and log out, never an empty window', async ({
  page,
}) => {
  const email = uniqueEmail('firstrun');
  let failAccounts = true;
  await page.route('**/api/accounts**', route =>
    failAccounts ? route.fulfill({ status: 500, body: '{"success":false}' }) : route.fallback()
  );

  await page.goto('/login?flow=signup');
  await page.getByLabel('אימייל').fill(email);
  await page.getByLabel('סיסמה', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'המשך' }).click();
  await typeCode(page, await latestCodeFor(email));
  await page.waitForURL(/\/overview/);

  await expect(page.getByText('לא הצלחנו לטעון את החשבון שלך')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('button', { name: 'דלג בינתיים' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'התנתק' })).toBeVisible();

  failAccounts = false;
  await page.getByRole('button', { name: 'נסה שוב' }).click();
  await expect(page.getByText('לא הצלחנו לטעון את החשבון שלך')).toBeHidden({ timeout: 15_000 });
  await expect(page.getByLabel('יתרה נוכחית')).toBeVisible();

  await page.getByRole('button', { name: 'התנתק' }).click();
  await page.waitForURL(/\/login|\/$/);
  expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull();
  await verifyAccount(null, { email, hasPassword: true, providers: [] });
  const user = await (await db()).collection('users').findOne({ email });
  expect(user!.hasCompletedOnboarding).not.toBe(true);
});

test('with the keyboard open on a small phone, the main button stays on screen and works', async ({
  page,
}) => {
  const email = uniqueEmail('keyboard');
  await page.goto('/login?flow=signup');
  await page.getByLabel('אימייל').fill(email);
  await page.getByLabel('סיסמה', { exact: true }).fill(PASSWORD);
  await page.getByLabel('סיסמה', { exact: true }).focus();

  // About what is left of a 360×640 screen once the keyboard is up.
  await page.setViewportSize({ width: 360, height: 330 });
  const submit = page.getByRole('button', { name: 'המשך' });
  await expect(submit).toBeInViewport({ ratio: 1 });
  await submit.click();
  await expect(page.getByRole('heading', { name: 'בדוק את האימייל' })).toBeVisible();
});
