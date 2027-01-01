export interface WrapSeason {
  /** The year being summed up, also while the season is closed. */
  year: number;
  isOpen: boolean;
  /** Whether the app itself still points people to the wrap. */
  isAnnounced: boolean;
}

export const OPENS_ON_DECEMBER = 20;
const DECEMBER = 12;
const JANUARY = 1;
const LAST_ANNOUNCED_IN_JANUARY = 7;

/** What is saved for a person who has opened this year's wrap from the bell. */
export const getYearWrapSeenId = (year: number): string => `year-wrap-${year}`;

/**
 * Opens every December 20 and closes at the end of January, for the year that just ended. The app
 * stops announcing it after January 7.
 */
export const getWrapSeason = (today: string): WrapSeason => {
  const [year, month, day] = today.split('-').map(Number);

  if (month === DECEMBER && day >= OPENS_ON_DECEMBER) {
    return { year, isOpen: true, isAnnounced: true };
  }

  const isOpen = month === JANUARY;

  return { year: year - 1, isOpen, isAnnounced: isOpen && day <= LAST_ANNOUNCED_IN_JANUARY };
};
