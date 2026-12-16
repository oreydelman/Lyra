import { describe, expect, it } from 'vitest';

import { summarizeClient } from '../../src/utils/clientSummary';

const IOS_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1';
const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
const DESKTOP_EDGE =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0';
const MAC_FIREFOX = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:121.0) Gecko/20100101 Firefox/121.0';
const INSTAGRAM_ANDROID =
  'Mozilla/5.0 (Linux; Android 13; SM-S908B; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 Instagram 310.0.0.37.109 Android';
const FACEBOOK_IOS =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/450.0.0.0]';
const MESSENGER_ANDROID =
  'Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 [FB_IAB/MESSENGER;FBAV/440.0.0.0]';
const GENERIC_IOS_WEBVIEW =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';

describe('summarizeClient', () => {
  it.each([
    [IOS_SAFARI, { browser: 'Safari', os: 'iOS', inAppBrowser: false }],
    [ANDROID_CHROME, { browser: 'Chrome', os: 'Android', inAppBrowser: false }],
    [DESKTOP_EDGE, { browser: 'Edge', os: 'Windows', inAppBrowser: false }],
    [MAC_FIREFOX, { browser: 'Firefox', os: 'macOS', inAppBrowser: false }],
  ])('summarizes a regular browser', (userAgent, expected) => {
    expect(summarizeClient(userAgent)).toEqual(expected);
  });

  it.each([
    [INSTAGRAM_ANDROID, 'instagram'],
    [FACEBOOK_IOS, 'facebook'],
    [MESSENGER_ANDROID, 'messenger'],
    [GENERIC_IOS_WEBVIEW, 'webview'],
  ])('flags an in-app browser', (userAgent, inAppApp) => {
    expect(summarizeClient(userAgent)).toMatchObject({ inAppBrowser: true, inAppApp });
  });

  it('reports unknown for a missing user agent', () => {
    expect(summarizeClient(undefined)).toEqual({ browser: 'Unknown', os: 'Unknown', inAppBrowser: false });
  });

  it('never echoes the raw user agent', () => {
    expect(JSON.stringify(summarizeClient(INSTAGRAM_ANDROID))).not.toContain('Mozilla');
  });
});
