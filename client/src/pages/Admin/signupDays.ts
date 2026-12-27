import dayjs from 'dayjs';

import { AdminUserDto } from '@/types/Admin';

import { toIsraelTime } from './activityTime';

export interface SignupDay {
  key: string;
  names: string[];
}

export const SIGNUP_DAY_COUNT = 14;

const DAY_KEY_FORMAT = 'YYYY-MM-DD';

const toDayKey = (date: string | Date) => toIsraelTime(date).format(DAY_KEY_FORMAT);

// Counting back from noon keeps a clock change from skipping or repeating a day.
const listDayKeys = (now: Date) => {
  const todayAtNoon = dayjs(`${toDayKey(now)}T12:00`);

  return Array.from({ length: SIGNUP_DAY_COUNT }, (_, index) =>
    todayAtNoon.subtract(SIGNUP_DAY_COUNT - 1 - index, 'day').format(DAY_KEY_FORMAT)
  );
};

export const buildSignupDays = (
  users: Pick<AdminUserDto, 'name' | 'createdAt'>[],
  now: Date
): SignupDay[] => {
  const namesByDay = new Map<string, string[]>();

  users.forEach(({ name, createdAt }) => {
    const key = toDayKey(createdAt);

    namesByDay.set(key, [...(namesByDay.get(key) ?? []), name]);
  });

  return listDayKeys(now).map(key => ({ key, names: namesByDay.get(key) ?? [] }));
};
