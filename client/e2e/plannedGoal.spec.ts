import { expect, test } from '@playwright/test';

import {
  closeDb,
  finishSetupViaApi,
  openSignedIn,
  postJson,
  signUpViaApi,
  uniqueEmail,
} from './helpers/stack';

const PASSWORD = 'Correct-Horse-42';
const GOAL_NAME = 'טיול משפחתי ארוך למרוקו';

test.afterAll(closeDb);

const signUpWithGoal = async () => {
  const { token } = await signUpViaApi(uniqueEmail('goal'), PASSWORD);
  await finishSetupViaApi(token);
  const inAYear = new Date();
  inAYear.setUTCFullYear(inAYear.getUTCFullYear() + 1);
  const created = await postJson(
    '/api/goals',
    {
      name: GOAL_NAME,
      icon: 'Flight',
      color: '#0ea5e9',
      targetAmount: 12000,
      targetDate: inAYear.toISOString().slice(0, 10),
    },
    token
  );
  expect(created.status, JSON.stringify(created.body)).toBeLessThan(300);

  return token;
};

test('a planned goal payment fits in the table and can be marked as paid', async ({ page }) => {
  const token = await signUpWithGoal();
  await page.setViewportSize({ width: 1280, height: 800 });
  await openSignedIn(page, token, '/transactions');

  const planned = page.getByText(/^מתוכנן · /);
  await expect(planned).toBeVisible();
  await expect(page.getByText(`חיסכון ל${GOAL_NAME}`)).toBeVisible();

  const sidewaysScroll = await planned.evaluate(row => {
    const parents: Element[] = [];

    for (let parent = row.parentElement; parent; parent = parent.parentElement) {
      parents.push(parent);
    }

    return parents
      .filter(({ clientWidth, scrollWidth }) => clientWidth > 0 && scrollWidth > clientWidth)
      .filter(parent => /auto|scroll/.test(getComputedStyle(parent).overflowX)).length;
  });
  expect(sidewaysScroll).toBe(0);

  await page.getByRole('button', { name: 'פעולות נוספות' }).first().click();
  await page.getByRole('menuitem', { name: 'סמן כשולם' }).click();

  await expect(planned).toHaveCount(0);
  await expect(page.getByText(`חיסכון ל${GOAL_NAME}`).first()).toBeVisible();
});
