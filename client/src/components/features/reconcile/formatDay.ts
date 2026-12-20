import dayjs from 'dayjs';

export const formatShortDay = (day: string) => dayjs(day).format('DD.MM.YYYY');

export const formatLongDay = (day: Date | string, language: string) =>
  new Date(day).toLocaleDateString(language, { day: 'numeric', month: 'long' });
