export interface WrapSeason {
  /** The year being summed up, also while the season is closed. */
  year: number;
  isOpen: boolean;
}

const OPENS_ON_DECEMBER = 20;
const DECEMBER = 12;
const JANUARY = 1;

/** Opens every December 20 and closes at the end of January, for the year that just ended. */
export const getWrapSeason = (today: string): WrapSeason => {
  const [year, month, day] = today.split('-').map(Number);

  if (month === DECEMBER && day >= OPENS_ON_DECEMBER) {
    return { year, isOpen: true };
  }

  return { year: year - 1, isOpen: month === JANUARY };
};
