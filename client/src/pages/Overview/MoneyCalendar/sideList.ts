export const SIDE_LIST_LIMIT = 3;

export const getSideTitleKey = (isPastMonth: boolean) =>
  isPastMonth ? 'calendar.biggestMovements' : 'calendar.upcoming';
