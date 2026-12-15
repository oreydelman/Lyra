export interface MonthRef {
  year: number;
  month: number;
}

export const shiftMonth = ({ year, month }: MonthRef, offset: number): MonthRef => {
  const index = year * 12 + month + offset;

  return { year: Math.floor(index / 12), month: ((index % 12) + 12) % 12 };
};
