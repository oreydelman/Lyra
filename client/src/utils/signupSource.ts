import { SIGNUP_CHANNELS, SIGNUP_SOURCES, SignupChannel, SignupSource } from '@lyra/shared';

import { ROUTES } from '@/constants/Routes';

const SOURCE_PARAM = 'from';
const CHANNEL_PARAM = 'via';
const INVITATION_PATH = ROUTES.INVITATION_URL.replace(':token', '');

const PAGE_SOURCES: [path: string, source: SignupSource][] = [
  [ROUTES.YEAR_WRAP_URL, 'year-wrap'],
  [ROUTES.BLOG_URL, 'blog'],
  [ROUTES.CALCULATORS_URL, 'calculators'],
];

const isWithin = (path: string, parent: string) => path === parent || path.startsWith(`${parent}/`);

const readPageSource = (path: string): SignupSource =>
  path === ROUTES.HOME_URL
    ? 'home'
    : (PAGE_SOURCES.find(([parent]) => isWithin(path, parent))?.[1] ?? 'other');

const pickKnown = <T extends string>(known: readonly T[], value: string | null) =>
  known.find(item => item === value);

/** The address carries where a visitor came from, so nothing has to be stored on their device. */
export const addSignupSource = (authPath: string, currentPath: string, channel: SignupChannel) => {
  const params = new URLSearchParams();
  const source = readPageSource(currentPath);

  if (source !== 'other') {
    params.set(SOURCE_PARAM, source);
  }

  if (channel !== 'unknown') {
    params.set(CHANNEL_PARAM, channel);
  }

  const query = params.toString();

  return query ? `${authPath}?${query}` : authPath;
};

export const readSignupSource = (searchParams: URLSearchParams): SignupSource => {
  if (searchParams.get('next')?.startsWith(INVITATION_PATH)) {
    return 'invitation';
  }

  return pickKnown(SIGNUP_SOURCES, searchParams.get(SOURCE_PARAM)) ?? 'other';
};

export const readSignupChannel = (searchParams: URLSearchParams): SignupChannel | undefined =>
  pickKnown(SIGNUP_CHANNELS, searchParams.get(CHANNEL_PARAM));

export const isFromYearWrap = (searchParams: URLSearchParams) =>
  readSignupSource(searchParams) === 'year-wrap';
