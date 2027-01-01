const DISMISSED_YEAR_KEY = 'lyra_year_wrap_dismissed';
const SHOWN_DAY_KEY = 'lyra_year_wrap_shown';

export const isSheetDue = (year: number, today: string): boolean =>
  localStorage.getItem(DISMISSED_YEAR_KEY) !== String(year) &&
  localStorage.getItem(SHOWN_DAY_KEY) !== today;

export const saveSheetShown = (today: string) => localStorage.setItem(SHOWN_DAY_KEY, today);

export const saveSheetDismissed = (year: number) =>
  localStorage.setItem(DISMISSED_YEAR_KEY, String(year));
