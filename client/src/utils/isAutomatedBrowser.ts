const BOT_PATTERN = /bot|crawl|spider|slurp|facebookexternalhit|lighthouse|headless/i;

// The build opens every public page to prerender it, and search engines run the page's code too.
export const isAutomatedBrowser = () =>
  navigator.webdriver || BOT_PATTERN.test(navigator.userAgent);
