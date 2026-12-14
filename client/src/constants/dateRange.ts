import dayjs from 'dayjs';

// Whole years, so the month selector and the date pickers stop at the same place.
export const MIN_SELECTABLE_DATE = dayjs().subtract(5, 'year').startOf('year');
export const MAX_SELECTABLE_DATE = dayjs().add(2, 'year').endOf('year');
