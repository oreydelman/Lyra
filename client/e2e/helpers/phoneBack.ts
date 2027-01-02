import type { Page } from '@playwright/test';

const PRESSING = 'data-phone-back';

// Android sends Back to what is open before the page history, which page.goBack() skips. In this
// browser a raw Escape takes that same route, so the page's own Escape handlers must not see it.
// Call before the page opens: the listener has to come before the app's.
export const allowPhoneBack = (page: Page) =>
  page.addInitScript(attribute => {
    window.addEventListener(
      'keydown',
      event => {
        if (document.documentElement.hasAttribute(attribute)) {
          event.stopImmediatePropagation();
        }
      },
      true
    );
  }, PRESSING);

export const pressPhoneBack = async (page: Page) => {
  const root = page.locator('html');
  await root.evaluate((element, attribute) => element.setAttribute(attribute, ''), PRESSING);
  await page.keyboard.press('Escape');
  await root.evaluate((element, attribute) => element.removeAttribute(attribute), PRESSING);
};
