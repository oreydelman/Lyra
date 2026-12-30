import { SignupChannel } from '@lyra/shared';

import { isInAppBrowser } from '@/utils/device';

const CHANNEL_PATTERNS: [SignupChannel, RegExp][] = [
  ['instagram', /instagram|^ig$/i],
  ['facebook', /facebook|^fb$|\bfb\.com|FBAN|FBAV/i],
  ['whatsapp', /whatsapp|^wa$|\bwa\.me/i],
  ['google', /google/i],
];

const matchChannel = (text: string) =>
  CHANNEL_PATTERNS.find(([, pattern]) => pattern.test(text))?.[0];

const readHost = (address: string) => /^[a-z-]+:\/\/([^/:?#]+)/i.exec(address)?.[1];

const readOtherSite = (referrer: string): string | null => {
  const host = readHost(referrer);

  return host && host !== window.location.hostname ? host : null;
};

/** Names the site this visit came from, using only what the browser sends with the page itself. */
export const detectVisitChannel = (): SignupChannel => {
  const params = new URLSearchParams(window.location.search);
  const campaign = params.get('utm_source');

  if (campaign) {
    return matchChannel(campaign) ?? 'other';
  }

  const otherSite = readOtherSite(document.referrer);
  const namedChannel =
    matchChannel(otherSite ?? '') ?? (isInAppBrowser() ? matchChannel(navigator.userAgent) : null);

  if (namedChannel) {
    return namedChannel;
  }

  // Facebook adds this to every link opened from it, even when it hides the referrer.
  if (params.has('fbclid')) {
    return 'facebook';
  }

  return otherSite ? 'other' : 'unknown';
};
