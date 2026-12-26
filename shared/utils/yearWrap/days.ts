const DAY_MS = 24 * 60 * 60 * 1000;

export const toMonth = (day: string): string => day.slice(0, 7);

export const toYear = (day: string): number => Number(day.slice(0, 4));

export const toWeekday = (day: string): number => new Date(`${day}T00:00:00Z`).getUTCDay();

export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

export const monthsBetween = (from: string, to: string): number =>
  (toYear(to) - toYear(from)) * 12 + (Number(to.slice(5, 7)) - Number(from.slice(5, 7)));

export const distinctSorted = (values: string[]): string[] => [...new Set(values)].sort();
