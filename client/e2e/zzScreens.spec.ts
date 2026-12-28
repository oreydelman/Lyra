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

// Temporary: takes pictures for a look at the screens, and fails so that CI keeps them.
test.afterAll(closeDb);
test.setTimeout(180_000);

const LOOKS = [
  { name: 'he-dark', lang: 'he', mode: 'dark', width: 390, height: 749 },
  { name: 'he-light', lang: 'he', mode: 'light', width: 390, height: 749 },
  { name: 'en-dark-small', lang: 'en', mode: 'dark', width: 360, height: 640 },
  { name: 'he-dark-desktop', lang: 'he', mode: 'dark', width: 1280, height: 800 },
];

test('pictures', async ({ page }, info) => {
  const { token } = await signUpViaApi(uniqueEmail('screens'), 'Correct-Horse-42');
  await finishSetupViaApi(token);
  const read = async (path: string) =>
    ((await (await fetch(`${API_URL}${path}`, { headers: { Authorization: `Bearer ${token}` } })).json()) as {
      data: { _id: string }[];
    }).data;
  const create = async (path: string, body: object) =>
    (await postJson(path, body, token)).body.data as { _id: string };
  const [account] = await read('/api/accounts');
  const [method] = await read('/api/payment-methods');
  const base = { type: 'Expense', color: '#e91e63', icon: 'Favorite' };
  const home = await create('/api/categories', { ...base, name: 'קניות' });
  const lisa = await create('/api/categories', { ...base, name: 'ליסה' });
  const other = await create('/api/categories', { ...base, name: 'אוכל בחוץ ובילויים עם שם ארוך' });
  const expenses: string[] = [];

  for (const name of ['חומוס אליהו', 'ספר לאמא', 'סופר פארם סניף דיזנגוף סנטר תל אביב', 'ארומה']) {
    const expense = await create('/api/transactions', {
      name,
      amount: 90,
      type: 'Expense',
      date: new Date().toISOString(),
      accountId: account._id,
      paymentMethodId: method._id,
      categoryId: home._id,
    });
    expenses.push(expense._id);
  }

  await page.route('https://claude.ai/**', route => route.fulfill({ body: 'back' }));
  const first = await startConnecting();
  await openSignedIn(page, token, first.consentPath);
  await page.getByRole('checkbox').nth(1).check();
  await page.getByRole('button', { name: 'אישור כולל עריכה' }).click();
  await page.waitForURL('https://claude.ai/**');
  const assistant = await finishConnecting(first, new URL(page.url()).searchParams.get('code')!);
  const move = async (ids: string[], category: string) => {
    const { previewId } = (
      await callTool(assistant, 'previewCategoryChanges', {
        changes: ids.map(transactionId => ({ transactionId, category })),
      })
    ).structuredContent;

    return (await callTool(assistant, 'saveCategoryChanges', { previewId })).structuredContent.batchId;
  };
  const old = await move(expenses, lisa._id);
  await move([expenses[3]], other._id);
  await callTool(assistant, 'undoCategoryChanges', { batchId: old });
  await move(expenses.slice(0, 3), other._id);
  await postJson('/api/mcp/connections/personal', { workspaceId: (await read('/api/workspaces').then(rows => (rows[0] as never as { workspace: { _id: string } }).workspace._id)), name: 'המחשב הנייד שלי', includeFiles: false }, token);

  const shoot = async (target: Page, name: string, fullPage = false) =>
    target.screenshot({ path: info.outputPath(`${name}.png`), fullPage, animations: 'disabled' });

  for (const look of LOOKS) {
    await page.setViewportSize({ width: look.width, height: look.height });
    await page.goto('/login');
    await page.evaluate(
      ([lang, mode]) => {
        localStorage.setItem('i18nextLng', lang);
        localStorage.setItem('lyra:colorMode', mode);
      },
      [look.lang, look.mode] as const
    );
    const app = await startConnecting();
    await openSignedIn(page, token, app.consentPath);
    await expect(page.getByRole('checkbox')).toHaveCount(2);
    await page.waitForTimeout(800);
    await shoot(page, `${look.name}-1-consent`);
    await page.getByRole('checkbox').nth(1).check();
    await page.waitForTimeout(600);
    await shoot(page, `${look.name}-2-consent-edit`);

    await page.goto('/settings/connected-apps');
    await expect(page.getByRole('switch').first()).toBeVisible();
    await page.waitForTimeout(1200);
    await shoot(page, `${look.name}-3-settings`);
    const toggle = page.getByRole('switch', { name: /שינוי קטגוריות|Change categories/ }).first();
    await toggle.scrollIntoViewIfNeeded();
    await toggle.click();
    await page.waitForTimeout(800);
    await toggle.click();
    await page.waitForTimeout(600);
    await shoot(page, `${look.name}-4-dialog`);
    await page.getByRole('dialog').getByRole('button').last().click();
    await expect(toggle).toBeChecked();
    const history = page.getByText(/^(שינויים שנעשו דרך AI|Changes made through AI)$/);
    await history.evaluate(element => element.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(500);
    await shoot(page, `${look.name}-5-history`);
    const last = page.locator('[aria-expanded]').last();
    await last.click();
    await page.waitForTimeout(500);
    await last.evaluate(element => element.scrollIntoView({ block: 'start' }));
    await shoot(page, `${look.name}-6-undone`);
  }

  await page.setViewportSize({ width: 390, height: 749 });
  await page.route('**/api/mcp/oauth/requests/**', async route => {
    await new Promise(resolve => setTimeout(resolve, 4000));
    await route.continue();
  });
  await page.route('**/api/mcp/con*', async route => {
    await new Promise(resolve => setTimeout(resolve, 4000));
    await route.continue();
  });
  await page.route('**/api/mcp/category-batches*', async route => {
    await new Promise(resolve => setTimeout(resolve, 8000));
    await route.continue();
  });
  const app = await startConnecting();
  await page.goto(app.consentPath, { waitUntil: 'commit' });
  await page.getByRole('checkbox').first().waitFor();
  await shoot(page, 'loading-1-consent');
  await page.goto('/settings/connected-apps', { waitUntil: 'commit' });
  await page.waitForTimeout(3000);
  await shoot(page, 'loading-2-settings');
  expect('pictures').toBe('taken');
});
