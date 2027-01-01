export const getMonthName = (
  monthIndex: number,
  locale: string,
  length: 'long' | 'short' = 'long'
): string =>
  new Intl.DateTimeFormat(locale, { month: length, timeZone: 'UTC' }).format(
    new Date(Date.UTC(2000, monthIndex, 1))
  );
