import dayjs from 'dayjs';

import { AdminUserDto } from '@/types/Admin';

import { toIsraelTime } from './activityTime';

export interface SignupDay {
  key: string;
  names: string[];
}

export const DAYS_IN_WEEK = 7;
export const DAYS_IN_MONTH = 30;

const DAY_KEY_FORMAT = 'YYYY-MM-DD';

const toDayKey = (date: string | Date) => toIsraelTime(date).format(DAY_KEY_FORMAT);

// Counting from noon to noon keeps a clock change from skipping or repeating a day.
const toNoon = (dayKey: string) => dayjs(`${dayKey}T12:00`);

const listDayKeys = (firstKey: string, todayKey: string) => {
  const today = toNoon(todayKey);
  const daysSinceFirst = Math.round(today.diff(toNoon(firstKey), 'day', true)) + 1;
  const dayCount = Math.max(daysSinceFirst, DAYS_IN_MONTH);

  return Array.from({ length: dayCount }, (_, index) =>
    today.subtract(dayCount - 1 - index, 'day').format(DAY_KEY_FORMAT)
  );
};

const groupNamesByDay = (users: Pick<AdminUserDto, 'name' | 'createdAt'>[]) => {
  const namesByDay = new Map<string, string[]>();

  users.forEach(({ name, createdAt }) => {
    const key = toDayKey(createdAt);

    namesByDay.set(key, [...(namesByDay.get(key) ?? []), name]);
  });

  return namesByDay;
};

// Every day from the first sign-up until today, oldest first.
export const buildSignupDays = (
  users: Pick<AdminUserDto, 'name' | 'createdAt'>[],
  now: Date
): SignupDay[] => {
  const namesByDay = groupNamesByDay(users);
  const todayKey = toDayKey(now);
  const firstKey = [...namesByDay.keys()].sort()[0] ?? todayKey;

  return listDayKeys(firstKey, todayKey).map(key => ({ key, names: namesByDay.get(key) ?? [] }));
};

export const countSignups = (days: SignupDay[], lastDayCount: number) =>
  days.slice(-lastDayCount).reduce((count, day) => count + day.names.length, 0);

// The oldest window is filled up with days already seen in the one after it, so it stays full.
export const getSignupWindow = (days: SignupDay[], size: number, daysBack: number) => {
  const start = Math.max(days.length - daysBack - size, 0);

  return { days: days.slice(start, start + size), hasOlder: start > 0 };
};
