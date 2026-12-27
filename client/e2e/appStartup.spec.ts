import { expect, type Page, test } from '@playwright/test';

import { closeDb, finishSetupViaApi, signUpViaApi, uniqueEmail } from './helpers/stack';

const PASSWORD = 'Correct-Horse-42';
const APP_SCRIPT = '**/src/main.tsx';
const STUCK_TITLE = 'הטעינה של Lyra נתקעה';

test.afterAll(closeDb);

/** Puts a signed-in session in the browser without starting the app, as a phone has before it is opened. */
const storeSession = async (page: Page) => {
  const { token, user } = await signUpViaApi(uniqueEmail('startup'), PASSWORD);
  await finishSetupViaApi(token);
  await page.goto('/robots.txt');
  await page.evaluate(
    ([storedToken, storedUser]) => {
      localStorage.setItem('token', storedToken);
      localStorage.setItem('user', storedUser);
    },
    [token, JSON.stringify(user)] as const
  );
};

const openApp = (page: Page) => page.goto('/overview', { waitUntil: 'commit' });

const expectAppIsOpen = (page: Page) =>
  expect(page.getByRole('button', { name: 'פתיחת התפריט' })).toBeVisible({ timeout: 30_000 });

const countPageLoads = (page: Page) => {
  const loads = { count: 0 };
  page.on('request', request => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
      loads.count += 1;
    }
  });

  return loads;
};

// What the host answers for a script that a newer version replaced: a page, with status 200.
const answerWithPage = { status: 200, contentType: 'text/html', body: '<!DOCTYPE html>' };

test('opens once when everything loads', async ({ page }) => {
  await storeSession(page);
  const loads = countPageLoads(page);

  await openApp(page);

  await expectAppIsOpen(page);
  expect(loads.count).toBe(1);
  await expect(page.getByText(STUCK_TITLE)).toBeHidden();
});

test('opens by itself when the page asks for a script that an update removed', async ({ page }) => {
  await storeSession(page);
  const loads = countPageLoads(page);
  await page.route(APP_SCRIPT, route => route.fulfill(answerWithPage), { times: 1 });

  await openApp(page);

  await expectAppIsOpen(page);
  expect(loads.count).toBe(2);
});

test('offers a reload when the app script keeps failing', async ({ page }) => {
  await storeSession(page);
  const loads = countPageLoads(page);
  await page.route(APP_SCRIPT, route => route.fulfill(answerWithPage));

  await openApp(page);

  await expect(page.getByText(STUCK_TITLE)).toBeVisible();
  expect(loads.count).toBe(2);

  await page.unroute(APP_SCRIPT);
  await page.getByRole('button', { name: 'רענון הדף' }).click();

  await expectAppIsOpen(page);
});

test('shows that Lyra is loading while the app script is slow, then offers a reload', async ({
  page,
}) => {
  await storeSession(page);
  let releaseScript = () => {};
  const scriptArrives = new Promise<void>(resolve => {
    releaseScript = resolve;
  });
  await page.route(APP_SCRIPT, async route => {
    await scriptArrives;
    await route.continue();
  });

  await openApp(page);

  await expect(page.getByText('טוען את Lyra...')).toBeVisible();
  await expect(page.getByText(STUCK_TITLE)).toBeVisible({ timeout: 15_000 });

  releaseScript();

  await expectAppIsOpen(page);
  await expect(page.getByText(STUCK_TITLE)).toBeHidden();
});

test('opens when the fonts never arrive', async ({ page }) => {
  await storeSession(page);
  await page.route('https://fonts.googleapis.com/**', () => {});

  await openApp(page);

  await expectAppIsOpen(page);
});
