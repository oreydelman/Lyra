import { expect, type Page, test } from '@playwright/test';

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

test.afterAll(closeDb);

interface Row {
  _id: string;
  name: string;
  parentId?: string | null;
  type?: string;
}

const getData = async (path: string, token: string) => {
  const res = await fetch(`${API_URL}${path}`, { headers: { Authorization: `Bearer ${token}` } });

  return ((await res.json()) as { data: Row[] }).data;
};

const createVia = async (path: string, body: object, token: string) => {
  const created = await postJson(path, body, token);
  expect(created.status, JSON.stringify(created.body)).toBeLessThan(300);

  return created.body.data as Row;
};

/** Someone with one category that has a budget and two expenses this month. */
const signUpWithBudgetedCategory = async () => {
  const { token } = await signUpViaApi(uniqueEmail('subs'), PASSWORD);
  await finishSetupViaApi(token);
  const [account] = await getData('/api/accounts', token);
  const paymentMethods = await getData('/api/payment-methods', token);
  // Before its billing day, a card purchase counts toward the previous month and would not show here.
  const paymentMethod = paymentMethods.find(({ type }) => type === 'Bank Transfer')!;
  const today = new Date();
  const lisa = await createVia(
    '/api/categories',
    { name: 'ליסה', type: 'Expense', color: '#e91e63', icon: 'Favorite' },
    token
  );
  await createVia(
    '/api/budgets',
    {
      categoryId: lisa._id,
      year: today.getFullYear(),
      month: today.getMonth() + 1,
      limit: 1500,
    },
    token
  );

  for (const [name, amount] of [
    ['מסעדה', 200],
    ['פרחים', 90],
  ]) {
    await createVia(
      '/api/transactions',
      {
        name,
        amount,
        type: 'Expense',
        date: today.toISOString(),
        accountId: account._id,
        paymentMethodId: paymentMethod._id,
        categoryId: lisa._id,
      },
      token
    );
  }

  return { token, lisaId: lisa._id };
};

const openCategoryMenu = async (page: Page, name: string) => {
  const tile = page
    .locator('[role=button]')
    .filter({ hasText: new RegExp(`^${name}$`) })
    .first();
  await tile.getByRole('button', { name: 'אפשרויות' }).click();
};

test('a category gets sub-categories, hands over its budget and its expenses move in', async ({
  page,
}) => {
  const { token, lisaId } = await signUpWithBudgetedCategory();
  await openSignedIn(page, token, '/categories');

  await openCategoryMenu(page, 'ליסה');
  await page.getByRole('menuitem', { name: 'הוספת תת־קטגוריה' }).click();
  await page.getByLabel('שם').first().fill('דייטים');
  await page.getByRole('button', { name: 'עוד אחת' }).click();
  await page.getByLabel('שם').nth(1).fill('מתנות');
  await page.getByRole('button', { name: 'שמור' }).click();

  await page.getByRole('radio', { name: 'מתנות' }).click();
  await page.getByRole('button', { name: 'העבר למתנות' }).click();
  await page.getByRole('button', { name: 'בחירת הוצאות' }).click();

  await expect(page).toHaveURL(new RegExp(`/categories/${lisaId}/move-expenses`));
  await page.getByRole('checkbox', { name: /מסעדה/ }).click();
  await page.getByTitle('דייטים').click();
  await expect(page.getByRole('checkbox', { name: /מסעדה/ })).toHaveCount(0);
  await expect(page.getByRole('checkbox', { name: /פרחים/ })).toBeVisible();

  const categories = await getData('/api/categories', token);
  const dates = categories.find(({ name }) => name === 'דייטים')!;
  const gifts = categories.find(({ name }) => name === 'מתנות')!;
  expect(dates.parentId).toBe(lisaId);
  expect(gifts.parentId).toBe(lisaId);

  await page.goto('/overview');
  const umbrella = page.locator('[aria-expanded]').filter({ hasText: 'ליסה' });
  await umbrella.click();
  await expect(umbrella).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('דייטים', { exact: true })).toBeVisible();
  await expect(page.getByText('כללי', { exact: true })).toBeVisible();
});

test('on a computer, a budget that opens scrolls inside its card and never stretches it', async ({
  page,
}) => {
  const { token, lisaId } = await signUpWithBudgetedCategory();
  const subs = Array.from({ length: 14 }, (_, index) => ({ name: `תת ${index + 1}` }));
  await createVia(`/api/categories/${lisaId}/subs`, { subs, budgetTo: 0 }, token);
  const now = new Date();

  for (const { name, _id } of await getData('/api/categories', token)) {
    if (name.startsWith('תת ') && name !== 'תת 1') {
      await createVia(
        '/api/budgets',
        { categoryId: _id, year: now.getFullYear(), month: now.getMonth() + 1, limit: 50 },
        token
      );
    }
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await openSignedIn(page, token);
  const umbrella = page.locator('[aria-expanded]').filter({ hasText: 'ליסה' });
  const card = page.locator('.MuiCard-root').filter({ has: umbrella });
  const getCardHeight = async () => (await card.boundingBox())!.height;
  await expect(umbrella).toBeVisible();
  await page.waitForLoadState('networkidle');
  const closedHeight = await getCardHeight();

  await umbrella.click();
  await expect(page.getByText('תת 1', { exact: true })).toBeVisible();
  await page.getByText('תת 14', { exact: true }).scrollIntoViewIfNeeded();
  await expect(page.getByText('תת 14', { exact: true })).toBeInViewport();

  // A banner that arrives late leaves the cards less room, so the card may only have become shorter.
  expect(await getCardHeight()).toBeLessThanOrEqual(closedHeight);
});

test('a sub is picked in one tap, and deleting it leaves its expenses with the umbrella', async ({
  page,
}) => {
  const { token, lisaId } = await signUpWithBudgetedCategory();
  await createVia(`/api/categories/${lisaId}/subs`, { subs: [{ name: 'דייטים' }], budgetTo: 0 }, token);
  await openSignedIn(page, token, '/transactions');

  await page.getByText('מסעדה').first().click();
  await page.getByLabel('קטגוריה').click();
  await page.getByRole('option', { name: 'דייטים' }).last().click();
  await expect(page.getByText('ליסה · דייטים').first()).toBeVisible();
  await page.getByRole('button', { name: 'עדכן' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('ליסה · דייטים')).toBeVisible();

  await page.goto('/categories');
  await openCategoryMenu(page, 'דייטים');
  await page.getByRole('menuitem', { name: 'מחק קטגוריה' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^מחק/ }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  const impact = await fetch(`${API_URL}/api/categories/${lisaId}/impact`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(((await impact.json()) as { data: object }).data).toMatchObject({ expenseCount: 2 });
});

test('deleting a category moves its expenses and budget to a new one', async ({ page }) => {
  const { token, lisaId } = await signUpWithBudgetedCategory();
  await openSignedIn(page, token, '/categories');

  await openCategoryMenu(page, 'ליסה');
  await page.getByRole('menuitem', { name: 'מחק קטגוריה' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'קטגוריה חדשה', exact: true }).first().click();
  await dialog.getByLabel('שם').fill('זוגיות');
  await dialog.getByRole('button', { name: 'מחק והעבר' }).click();
  await expect(dialog).toHaveCount(0);

  const categories = await getData('/api/categories', token);
  const replacement = categories.find(({ name }) => name === 'זוגיות')!;
  expect(categories.some(({ _id }) => _id === lisaId)).toBe(false);

  const impact = await fetch(`${API_URL}/api/categories/${replacement._id}/impact`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(((await impact.json()) as { data: object }).data).toMatchObject({
    expenseCount: 2,
    budgets: [{ limit: 1500 }],
  });
});

test('on a computer, a long list of budgets scrolls inside its card and not the page', async ({
  page,
}) => {
  const { token } = await signUpWithBudgetedCategory();
  const now = new Date();

  for (let number = 1; number <= 16; number += 1) {
    const { _id } = await createVia(
      '/api/categories',
      { name: `תקציב ${number}`, type: 'Expense', color: '#e91e63', icon: 'Favorite' },
      token
    );
    await createVia(
      '/api/budgets',
      { categoryId: _id, year: now.getFullYear(), month: now.getMonth() + 1, limit: 50 },
      token
    );
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await openSignedIn(page, token);
  const lastBudget = page.getByText('תקציב 16', { exact: true });
  const card = page.locator('.MuiCard-root').filter({ has: lastBudget });
  await expect(lastBudget).toBeAttached();
  await page.waitForLoadState('networkidle');

  await expect
    .poll(async () => (await card.boundingBox())!.height)
    .toBeLessThan(page.viewportSize()!.height);
  await lastBudget.scrollIntoViewIfNeeded();
  await expect(lastBudget).toBeInViewport();
});
