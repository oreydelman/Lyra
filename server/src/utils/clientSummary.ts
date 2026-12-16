export type ClientSummary = {
  browser: string;
  os: string;
  inAppBrowser: boolean;
  inAppApp?: string;
};

const UNKNOWN = 'Unknown';

// Order matters: Messenger's UA also contains the Facebook markers.
const IN_APP_BROWSERS: ReadonlyArray<[name: string, pattern: RegExp]> = [
  ['messenger', /MessengerForiOS|FB_IAB\/MESSENGER|Orca-Android/],
  ['facebook', /FBAN|FBAV|FB_IAB/],
  ['instagram', /Instagram/],
  ['whatsapp', /WhatsApp/],
  ['tiktok', /musical_ly|BytedanceWebview|TikTok/],
  ['snapchat', /Snapchat/],
  ['line', /\bLine\//],
  ['linkedin', /LinkedInApp/],
  ['twitter', /Twitter/],
  ['pinterest', /Pinterest/],
];

// Chrome and Safari always send these tokens; embedded WebViews drop or alter them.
const ANDROID_WEBVIEW = /; wv\)/;
const IOS_DEVICE = /iPhone|iPad|iPod/;
const IOS_WEBVIEW_WITHOUT_SAFARI_TOKEN = /AppleWebKit(?!.*Safari)/;

const BROWSERS: ReadonlyArray<[name: string, pattern: RegExp]> = [
  ['Edge', /Edg\/|EdgA\/|EdgiOS\//],
  ['Opera', /OPR\/|OPiOS\//],
  ['Samsung Internet', /SamsungBrowser/],
  ['Firefox', /Firefox|FxiOS/],
  ['Chrome', /Chrome|CriOS/],
  ['Safari', /Safari/],
];

const OPERATING_SYSTEMS: ReadonlyArray<[name: string, pattern: RegExp]> = [
  ['iOS', IOS_DEVICE],
  ['Android', /Android/],
  ['Windows', /Windows/],
  ['macOS', /Mac OS X|Macintosh/],
  ['ChromeOS', /CrOS/],
  ['Linux', /Linux/],
];

const findName = (table: ReadonlyArray<[string, RegExp]>, userAgent: string) =>
  table.find(([, pattern]) => pattern.test(userAgent))?.[0];

const findInAppName = (userAgent: string) => {
  const knownApp = findName(IN_APP_BROWSERS, userAgent);

  if (knownApp) {
    return knownApp;
  }

  const isAndroidWebView = ANDROID_WEBVIEW.test(userAgent);
  const isIosWebView = IOS_DEVICE.test(userAgent) && IOS_WEBVIEW_WITHOUT_SAFARI_TOKEN.test(userAgent);

  return isAndroidWebView || isIosWebView ? 'webview' : undefined;
};

export const summarizeClient = (userAgent: string | undefined): ClientSummary => {
  if (!userAgent) {
    return { browser: UNKNOWN, os: UNKNOWN, inAppBrowser: false };
  }

  const inAppApp = findInAppName(userAgent);

  return {
    browser: findName(BROWSERS, userAgent) ?? 'Other',
    os: findName(OPERATING_SYSTEMS, userAgent) ?? 'Other',
    inAppBrowser: inAppApp !== undefined,
    ...(inAppApp && { inAppApp }),
  };
};
