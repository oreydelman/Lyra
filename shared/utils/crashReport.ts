import { CRASH_DESCRIPTION_MAX_LENGTH, CRASH_PAGE_MAX_LENGTH } from '../schemas/failureEvents';

// A crash report keeps where it happened and what kind of error it was, never whose data it was.
const EMAIL = /[^\s@]+@[^\s@]+/g;
const HEBREW = /[\u0590-\u05FF\uFB1D-\uFB4F]+/g;
const DIGITS = /\d+/g;
const ID_SEGMENT = /^(?:[0-9a-f]{24}|[0-9a-f-]{32,36}|\d+|(?=[A-Za-z_-]*\d)[A-Za-z0-9_-]{20,})$/i;
const SUBJECT_SEPARATOR = ' | ';

const collapseSpaces = (text: string) => text.replace(/\s+/g, ' ').trim();

export const cleanCrashPage = (pathname: string): string => {
  const segments = pathname
    .split('?')[0]
    .split('#')[0]
    .split('/')
    .filter(Boolean)
    .map(segment => (ID_SEGMENT.test(segment) ? ':id' : segment.replace(HEBREW, '')))
    .filter(Boolean);

  return `/${segments.join('/')}`.replace(/\|/g, '').slice(0, CRASH_PAGE_MAX_LENGTH);
};

export const cleanCrashDescription = (text: string): string =>
  collapseSpaces(text.replace(EMAIL, '').replace(HEBREW, '').replace(DIGITS, '').replace(/\|/g, ''))
    .slice(0, CRASH_DESCRIPTION_MAX_LENGTH)
    .trim();

export const toCrashSubject = (page: string, description: string): string =>
  `${cleanCrashPage(page)}${SUBJECT_SEPARATOR}${cleanCrashDescription(description)}`;

export const crashPageOf = (subject: string): string => subject.split(SUBJECT_SEPARATOR)[0];
