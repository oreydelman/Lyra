import { ROUTES } from '@/constants/Routes';

const NOT_DESTINATIONS: string[] = [ROUTES.HOME_URL, ROUTES.LOGIN_URL, ROUTES.SIGNUP_URL];

export const isSafeInternalPath = (path: string | null): path is string =>
  !!path && path.startsWith('/') && !path.startsWith('//') && !path.includes('://');

export const buildAuthUrl = (authPath: string, destination?: string) => {
  const pathname = destination?.split('?')[0];

  if (!destination || !pathname || NOT_DESTINATIONS.includes(pathname)) {
    return authPath;
  }

  return `${authPath}?next=${encodeURIComponent(destination)}`;
};
