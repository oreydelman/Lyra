import { expect, test } from '@playwright/test';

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
// The middle of next month is on screen from any day of this one.
const PAYDAY = 15;

test.afterAll(closeDb);

const callApi = async (path: string, token: string, method = 'GET', body?: object) => {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body && JSON.stringify(body),
  });
  const answer = (await res.json()) as { data: { _id: string; type?: string }[] };
  expect(res.status, JSON.stringify(answer)).toBeLessThan(300);

  return answer.data;
};

/** 1,000 in the bank, with rent of 1,500 and a salary of 9,000 on the same day next month. */
const signUpWithRentAndSalary = async () => {
  const { token } = await signUpViaApi(uniqueEmail('timeline'), PASSWORD);
  await finishSetupViaApi(token);
  const [account] = await callApi('/api/accounts', token);
  const categories = await callApi('/api/categories', token);
  const methods = await callApi('/api/payment-methods', token);
  const bank = methods.find(({ type }) => type !== 'Credit Card')!;
  const now = new Date();
  const payday = new Date(Date.UTC(now.getFullYear(), now.getMonth() + 1, PAYDAY));

  for (const [name, type, amount] of [
    ['משכורת', 'Income', 9000],
    ['שכר דירה', 'Expense', 1500],
  ] as const) {
    const created = await postJson(
      '/api/recurring-templates/with-transactions',
      {
        name,
        type,
        amount,
        frequency: 'Monthly',
        dayOfMonth: PAYDAY,
        startDate: payday.toISOString().slice(0, 10),
        accountId: account._id,
        paymentMethodId: bank._id,
        categoryId: categories.find(category => category.type === type)!._id,
      },
      token
    );
    expect(created.status, JSON.stringify(created.body)).toBeLessThan(300);
  }

  await callApi(`/api/accounts/${account._id}`, token, 'PUT', { name: 'עובר ושב', balance: 1000 });

  return {
    token,
    paydayText: payday.toLocaleDateString('he-IL', {
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }),
  };
};

test('the timeline shows what is left after each charge, and is there again next time', async ({
  page,
}) => {
  const { token, paydayText } = await signUpWithRentAndSalary();
  await openSignedIn(page, token);

  await page.getByRole('button', { name: 'ציר זמן' }).click();

  // The charge counts before the income of the same day, so the lowest point is below zero.
  const lowestPoint = page.getByText('הנקודה הנמוכה:');
  await expect(lowestPoint).toContainText('500');
  await expect(lowestPoint).toContainText(paydayText);

  const rows = page.getByRole('button').filter({ hasText: 'היתרה אחרי' });
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText('שכר דירה');
  await expect(rows.nth(0)).toContainText('במינוס');
  await expect(rows.nth(1)).toContainText('משכורת');
  await expect(rows.nth(1)).toContainText('8,500');

  await rows.nth(0).click();
  await expect(page.getByRole('dialog').getByLabel('שם')).toHaveValue('שכר דירה');

  await page.reload();
  await expect(lowestPoint).toBeVisible();

  await page.getByRole('button', { name: 'יומן', exact: true }).click();
  await expect(lowestPoint).toHaveCount(0);
});
