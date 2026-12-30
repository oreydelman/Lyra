import { afterEach, describe, expect, it, vi } from 'vitest';

import { detectVisitChannel } from '@/utils/visitChannel';

const FACEBOOK_APP = 'Mozilla/5.0 (iPhone) [FBAN/FBIOS;FBAV/400.0]';

const visit = ({ search = '', referrer = '', userAgent = 'Mozilla/5.0 Safari' }) => {
  window.history.replaceState(null, '', `/${search}`);
  vi.spyOn(document, 'referrer', 'get').mockReturnValue(referrer);
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
};

describe('detectVisitChannel', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  it.each([
    ['a tagged link, before anything else', { search: '?utm_source=whatsapp&fbclid=1' }, 'whatsapp'],
    ['an unfamiliar tag', { search: '?utm_source=newsletter' }, 'other'],
    ['a Facebook link with no referrer', { search: '?fbclid=1' }, 'facebook'],
    ["Facebook's own browser", { userAgent: FACEBOOK_APP }, 'facebook'],
    ['an Instagram link, which also has fbclid', { search: '?fbclid=1', referrer: 'https://l.instagram.com/' }, 'instagram'],
    ['a search', { referrer: 'https://www.google.co.il/' }, 'google'],
    ['the Google app on Android', { referrer: 'android-app://com.google.android.googlequicksearchbox/' }, 'google'],
    ['another site', { referrer: 'https://news.example.com/post' }, 'other'],
    ['another page of Lyra', { referrer: `${window.location.origin}/blog` }, 'unknown'],
    ['no clue at all', {}, 'unknown'],
  ])('recognizes %s', (_visit, details, channel) => {
    visit(details);

    expect(detectVisitChannel()).toBe(channel);
  });
});
