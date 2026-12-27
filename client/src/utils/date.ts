import { Dayjs } from 'dayjs';

export const isToday = (date: string | Date) => {
  const d = new Date(date);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
};

export const getMonthPosition = (date: Dayjs) => date.year() * 12 + date.month();
