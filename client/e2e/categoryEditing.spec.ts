import { expect, type Locator, type Page, test } from '@playwright/test';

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

// These run first, so they also wait for Vite to build each page for the first time.
test.describe.configure({ timeout: 150_000 });

test.afterAll(closeDb);

// Sign-in requests from one address are limited, and all the tests here share one. The account
// doesn't change in between, so the first answer about it serves every page.
test.beforeEach(async ({ page }) => {
  let answer: string | undefined;

  await page.route('**/api/auth/me', async route => {
    if (answer) {
      return route.fulfill({ body: answer, contentType: 'application/json' });
    }

    const response = await route.fetch();

    if (response.ok()) {
      answer = await response.text();
    }

    return route.fulfill({ response });
  });
});

const readApi = async (path: string, token: string) => {
  const res = await fetch(`${API_URL}${path}`, { headers: { Authorization: `Bearer ${token}` } });

  return ((await res.json()) as { data: { _id: string; name: string }[] }).data;
};

interface Expense {
  _id: string;
  name: string;
  category?: unknown;
}

const readExpenses = async (token: string) => {
  const { data } = (await readApi('/api/transactions', token)) as unknown as { data: Expense[] };

  return data;
};

const signUpWithExpenses = async (names: string[]) => {
  const { token } = await signUpViaApi(uniqueEmail('assistant'), PASSWORD);
  await finishSetupViaApi(token);
  const [account] = await readApi('/api/accounts', token);
  const [paymentMethod] = await readApi('/api/payment-methods', token);
  const create = async (path: string, body: object) =>
    (await postJson(path, body, token)).body.data as { _id: string };
  const category = { type: 'Expense', color: '#e91e63', icon: 'Favorite' };
  const home = await create('/api/categories', { ...category, name: 'בית' });
  const lisa = await create('/api/categories', { ...category, name: 'ליסה' });

  for (const name of names) {
    await create('/api/transactions', {
      name,
      amount: 90,
      type: 'Expense',
      date: new Date().toISOString(),
      accountId: account._id,
      paymentMethodId: paymentMethod._id,
      categoryId: home._id,
    });
  }

  const expenses = await readExpenses(token);

  return {
    token,
    homeId: home._id,
    lisaId: lisa._id,
    expenseIds: names.map(name => expenses.find(expense => expense.name === name)!._id),
  };
};

/** Nothing sticks out at the sides, and no text is cut or wider than its own box. */
const expectEverythingFits = async (page: Page) => {
  const problems = await page.evaluate(() => {
    const hasOwnText = (element: Element) =>
      [...element.childNodes].some(node => node.nodeType === 3 && node.textContent?.trim());
    const isShown = (element: Element) => {
      const { width, height } = element.getBoundingClientRect();

      return width > 1 && height > 1 && getComputedStyle(element).visibility !== 'hidden';
    };

    // On a desktop the settings open over the last page, which isn't what is checked here.
    const screen = document.querySelector('[role=dialog]') ?? document.body;

    return [...screen.querySelectorAll('*')]
      .filter(element => hasOwnText(element) && isShown(element))
      .filter(element => {
        const { left, right } = element.getBoundingClientRect();
        const isCut =
          getComputedStyle(element).display !== 'inline' &&
          element.scrollWidth > element.clientWidth + 1;

        return left < -1 || right > window.innerWidth + 1 || isCut;
      })
      .map(element => element.textContent);
  });

  expect(problems).toEqual([]);
};

/** How readable a text is on what lies behind it, by the WCAG formula. */
const contrastOf = (text: Locator) =>
  text.evaluate(element => {
    const parse = (color: string) => {
      const [red, green, blue, opacity = 1] = color.match(/[\d.]+/g)!.map(Number);

      return { rgb: [red, green, blue], opacity };
    };
    const layers = [];

    for (let node: Element | null = element; node; node = node.parentElement) {
      layers.unshift(parse(getComputedStyle(node).backgroundColor));
    }

    const behind = layers.reduce(
      (below, { rgb, opacity }) =>
        below.map((value, index) => value * (1 - opacity) + rgb[index] * opacity),
      [255, 255, 255]
    );
    const luminance = (rgb: number[]) => {
      const [red, green, blue] = rgb
        .map(value => value / 255)
        .map(value => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));

      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const [dark, light] = [
      luminance(parse(getComputedStyle(element).color).rgb),
      luminance(behind),
    ].sort((one, other) => one - other);

    return (light + 0.05) / (dark + 0.05);
  });

/** Claude's own page after the approval, which the test must not really open. */
const catchReturn = (page: Page) =>
  page.route('https://claude.ai/**', route => route.fulfill({ body: 'back in Claude' }));

test('Claude moves an expense only after both permissions, and Lyra shows and undoes it', async ({
  page,
}) => {
  const {
    token,
    lisaId,
    expenseIds: [expenseId],
  } = await signUpWithExpenses(['חומוס אליהו']);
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
    await expectEverythingFits(page);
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
  await expectEverythingFits(page);

  await page.getByRole('button', { name: 'ביטול השינוי' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'ביטול השינוי' }).click();
  await expect(page.getByText('בוטל', { exact: true })).toBeVisible();
  const [expense] = await readExpenses(token);
  expect(JSON.stringify(expense.category)).not.toContain(lisaId);

  await toggle.click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(toggle).not.toBeChecked();
  expect((await callTool(assistant, 'previewCategoryChanges', change)).isError).toBe(true);
});

const LOOKS = [
  { lang: 'he', mode: 'light', width: 390, height: 749 },
  { lang: 'he', mode: 'dark', width: 390, height: 749 },
  { lang: 'en', mode: 'light', width: 360, height: 640 },
  { lang: 'en', mode: 'dark', width: 1280, height: 800 },
];

test('the new screens fit and stay readable in both languages, themes and sizes', async ({
  page,
}) => {
  const { token, homeId, lisaId, expenseIds } = await signUpWithExpenses([
    'סופר פארם סניף דיזנגוף סנטר תל אביב, קומה שנייה',
    'ארומה',
  ]);
  await catchReturn(page);
  const app = await startConnecting();
  await openSignedIn(page, token, app.consentPath);
  await page.getByRole('checkbox').nth(1).check();
  await page.getByRole('button', { name: 'אישור כולל עריכה' }).click();
  await page.waitForURL('https://claude.ai/**');
  const assistant = await finishConnecting(app, new URL(page.url()).searchParams.get('code')!);
  const move = async (ids: string[], category: string) => {
    const changes = ids.map(transactionId => ({ transactionId, category }));
    const { previewId } = (await callTool(assistant, 'previewCategoryChanges', { changes }))
      .structuredContent;

    return (await callTool(assistant, 'saveCategoryChanges', { previewId })).structuredContent
      .batchId;
  };
  const first = await move(expenseIds, lisaId);
  await move([expenseIds[1]], homeId);
  await callTool(assistant, 'undoCategoryChanges', { batchId: first });

  for (const { lang, mode, width, height } of LOOKS) {
    await test.step(`${lang} ${mode} ${width}`, async () => {
      await page.setViewportSize({ width, height });
      await page.goto('/robots.txt');
      await page.evaluate(
        ([language, colorMode]) => {
          localStorage.setItem('i18nextLng', language);
          localStorage.setItem('lyra:colorMode', colorMode);
        },
        [lang, mode] as const
      );
      await page.goto((await startConnecting()).consentPath);
      await page.getByRole('checkbox').nth(1).check();
      await expect(
        page.getByRole('button', { name: /אישור כולל עריכה|Allow with editing/ })
      ).toBeInViewport({ ratio: 1 });
      await expectEverythingFits(page);
      const badge = page.getByText(/^(עריכה|Editing)$/);
      expect(await contrastOf(badge)).toBeGreaterThan(4.5);
      const viewOnly = page.getByText(/^(צפייה בלבד|View only)$/);
      expect(await contrastOf(viewOnly)).toBeGreaterThan(4.5);

      await page.goto('/settings/connected-apps');
      await page
        .getByRole('button', { expanded: false })
        .filter({ hasText: /בוטל|Undone/ })
        .click();
      const summary = page.getByText(/אחד הוחזר לקטגוריה|1 went back/);
      await expect(summary).toBeVisible();
      await expectEverythingFits(page);
      const access = page.getByText(/^(צפייה ועריכת קטגוריות|View and edit categories)$/);
      expect(await contrastOf(access)).toBeGreaterThan(4.5);
      expect(await contrastOf(summary)).toBeGreaterThan(4.5);
    });
  }
});
