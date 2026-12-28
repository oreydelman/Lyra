import { expect, type Page, test } from '@playwright/test';

import { callTool, finishConnecting, startConnecting } from './helpers/assistant';
import {
  API_URL,
  closeDb,
  finishSetupViaApi,
  openSignedIn,
  postJson,
  signUpViaApi,
  uniqueEmail,
} from './helpers/stack';

const PASSWORD = 'Correct-Horse-42';
const PHONES = [
  { width: 390, height: 749 },
  { width: 360, height: 640 },
];

test.afterAll(closeDb);

const readApi = async (path: string, token: string) => {
  const res = await fetch(`${API_URL}${path}`, { headers: { Authorization: `Bearer ${token}` } });

  return ((await res.json()) as { data: { _id: string; name: string; category?: unknown }[] }).data;
};

const signUpWithExpense = async () => {
  const { token } = await signUpViaApi(uniqueEmail('assistant'), PASSWORD);
  await finishSetupViaApi(token);
  const [account] = await readApi('/api/accounts', token);
  const [paymentMethod] = await readApi('/api/payment-methods', token);
  const create = async (path: string, body: object) =>
    (await postJson(path, body, token)).body.data as { _id: string };
  const category = { type: 'Expense', color: '#e91e63', icon: 'Favorite' };
  const home = await create('/api/categories', { ...category, name: 'בית' });
  const lisa = await create('/api/categories', { ...category, name: 'ליסה' });
  const expense = await create('/api/transactions', {
    name: 'חומוס אליהו',
    amount: 90,
    type: 'Expense',
    date: new Date().toISOString(),
    accountId: account._id,
    paymentMethodId: paymentMethod._id,
    categoryId: home._id,
  });

  return { token, lisaId: lisa._id, expenseId: expense._id };
};

const expectNoSideScroll = async (page: Page) =>
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  ).toBeLessThanOrEqual(0);

/** Claude's own page after the approval, which the test must not really open. */
const catchReturn = (page: Page) =>
  page.route('https://claude.ai/**', route => route.fulfill({ body: 'back in Claude' }));

test('Claude moves an expense only after both permissions, and Lyra shows and undoes it', async ({
  page,
}) => {
  const { token, lisaId, expenseId } = await signUpWithExpense();
  await catchReturn(page);

  const app = await startConnecting();
  await openSignedIn(page, token, app.consentPath);
  const editing = page.getByRole('checkbox', { name: /לאפשר ל-Claude לשנות קטגוריות/ });
  const allowViewing = page.getByRole('button', { name: 'אישור לצפייה בלבד' });
  await expect(editing).not.toBeChecked();

  for (const phone of PHONES) {
    await page.setViewportSize(phone);
    await expect(allowViewing).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: 'דחייה' })).toBeInViewport({ ratio: 1 });
    await expect(page.getByText(/נחזיר אותך אל claude\.ai/)).toBeInViewport({ ratio: 1 });
    await editing.scrollIntoViewIfNeeded();
    await expect(editing).toBeInViewport({ ratio: 1 });
    await expectNoSideScroll(page);
  }

  await editing.check();
  await expect(page.getByRole('button', { name: 'אישור כולל עריכה' })).toBeVisible();
  await editing.uncheck();
  await allowViewing.click();
  await page.waitForURL('https://claude.ai/**');
  const assistant = await finishConnecting(app, new URL(page.url()).searchParams.get('code')!);
  const change = { changes: [{ transactionId: expenseId, category: lisaId }] };

  const refused = await callTool(assistant, 'previewCategoryChanges', change);
  expect(refused.isError).toBe(true);
  expect(refused.content[0].text).toContain('הגדרות › חיבור ל-AI › שינוי קטגוריות');

  await page.goto('/settings/connected-apps');
  const toggle = page.getByRole('switch', { name: 'שינוי קטגוריות' });
  await expect(toggle).not.toBeChecked();
  await expect(page.getByText(/עדיין אין שינויים/)).toBeVisible();
  await toggle.click();
  await page.getByRole('dialog').getByRole('button', { name: 'לאפשר עריכה' }).click();
  await expect(toggle).toBeChecked();
  await expect(page.getByText('צפייה ועריכת קטגוריות')).toBeVisible();

  const { previewId } = (await callTool(assistant, 'previewCategoryChanges', change))
    .structuredContent;
  await callTool(assistant, 'saveCategoryChanges', { previewId });
  await page.reload();
  const row = page.getByRole('listitem').filter({ hasText: 'חומוס אליהו' });
  await expect(row).toContainText('בית');
  await expect(row).toContainText('ליסה');
  await expectNoSideScroll(page);

  await page.getByRole('button', { name: 'ביטול השינוי' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'ביטול השינוי' }).click();
  await expect(page.getByText('בוטל', { exact: true })).toBeVisible();
  const [expense] = await readApi('/api/transactions', token);
  expect(JSON.stringify(expense.category)).not.toContain(lisaId);

  await toggle.click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(toggle).not.toBeChecked();
  expect((await callTool(assistant, 'previewCategoryChanges', change)).isError).toBe(true);
});
