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

const getData = async (path: string, token: string) => {
  const res = await fetch(`${API_URL}${path}`, { headers: { Authorization: `Bearer ${token}` } });

  return ((await res.json()) as { data: { _id: string; type?: string }[] }).data;
};

/** Someone whose overview has something to show. */
const signUpWithTransaction = async () => {
  const { token } = await signUpViaApi(uniqueEmail('opening'), PASSWORD);
  await finishSetupViaApi(token);
  const [account] = await getData('/api/accounts', token);
  const [paymentMethod] = await getData('/api/payment-methods', token);
  const category = (await getData('/api/categories', token)).find(c => c.type === 'Expense')!;
  const created = await postJson(
    '/api/transactions',
    {
      name: 'קפה',
      amount: 18,
      type: 'Expense',
      date: new Date().toISOString(),
      accountId: account._id,
      paymentMethodId: paymentMethod._id,
      categoryId: category._id,
    },
    token
  );
  expect(created.status, JSON.stringify(created.body)).toBe(201);

  return token;
};

const recordApiGets = (page: Page) => {
  const urls: string[] = [];
  page.on('request', request => {
    if (request.method() === 'GET' && request.url().startsWith(API_URL)) {
      urls.push(request.url().slice(API_URL.length));
    }
  });

  return urls;
};

test('the overview opens full, with one request for each thing it shows', async ({ page }) => {
  const token = await signUpWithTransaction();
  await openSignedIn(page, token);
  await expect(page.getByText('קפה').first()).toBeVisible();

  let releaseUser = () => {};
  const userHeld = new Promise<void>(resolve => {
    releaseUser = resolve;
  });
  await page.route('**/api/auth/me', async route => {
    await userHeld;
    await route.continue();
  });
  const gets = recordApiGets(page);
  await page.reload();
  await expect.poll(() => gets.some(url => url.includes('/forecast'))).toBe(true);
  releaseUser();
  await expect(page.getByText('קפה').first()).toBeVisible();
  await page.waitForLoadState('networkidle');

  // The bell and the waiting bills always ask again, by their own choice.
  const opening = gets.filter(url => !/notifications|bills\/pending/.test(url));
  expect(opening.filter((url, index) => opening.indexOf(url) !== index)).toEqual([]);
});

test('an expired session goes to the sign-in page', async ({ page }) => {
  const token = await signUpWithTransaction();
  await openSignedIn(page, token);
  await expect(page.getByText('קפה').first()).toBeVisible();

  await page.evaluate(() => localStorage.setItem('token', 'expired'));
  await page.reload();

  await expect(page).toHaveURL(/\/login/);
  expect(await page.evaluate(() => localStorage.getItem('user'))).toBeNull();
});
