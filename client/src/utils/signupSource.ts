import { ROUTES } from '@/constants/Routes';

const SOURCE_PARAM = 'from';
const YEAR_WRAP_SOURCE = 'year-wrap';

/** The address carries where a visitor came from, so nothing has to be stored on their device. */
export const addSignupSource = (authPath: string, currentPath: string) =>
  currentPath === ROUTES.YEAR_WRAP_URL
    ? `${authPath}?${SOURCE_PARAM}=${YEAR_WRAP_SOURCE}`
    : authPath;

export const isFromYearWrap = (searchParams: URLSearchParams) =>
  searchParams.get(SOURCE_PARAM) === YEAR_WRAP_SOURCE;
