export const MIN_INSTALLMENTS = 2;
export const MAX_INSTALLMENTS = 120;
export const DEFAULT_INSTALLMENTS = 3;

export const isValidInstallmentCount = (count: unknown): count is number =>
  typeof count === 'number' &&
  Number.isInteger(count) &&
  count >= MIN_INSTALLMENTS &&
  count <= MAX_INSTALLMENTS;

// Days are 'YYYY-MM-DD'. A month shorter than the first payment's day uses its own last day.
export const getLastInstallmentDay = (firstDay: string, count: number): string => {
  const [year, month, day] = firstDay.slice(0, 10).split('-').map(Number);
  const lastDayOfMonth = new Date(Date.UTC(year, month - 1 + count, 0)).getUTCDate();

  return new Date(Date.UTC(year, month - 2 + count, Math.min(day, lastDayOfMonth)))
    .toISOString()
    .slice(0, 10);
};
