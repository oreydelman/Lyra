import {
  buildWrap,
  fromCents,
  getWrapSeason,
  WRAP_MINIMUM,
  WrapEntry,
  YearWrapResponse,
} from '@lyra/shared';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

import * as transactionRepository from '../repositories/transactionRepository';

dayjs.extend(utc);
dayjs.extend(timezone);

const ISRAEL_TZ = 'Asia/Jerusalem';
const DAY_MS = 24 * 60 * 60 * 1000;

export const getCurrentWrapSeason = () => getWrapSeason(toIsraelDay(new Date()));

export const getYearWrap = async (workspaceId: string): Promise<YearWrapResponse> => {
  const today = toIsraelDay(new Date());
  const { year } = getWrapSeason(today);
  const { from, to } = getFetchWindow(year);
  const rows = await transactionRepository.findForYearWrap(workspaceId, from, to);
  const entries = rows.map(toWrapEntry).filter(({ day }) => day.startsWith(`${year}-`));

  return { year, wrap: buildWrap(entries, { asOf: today, minimum: WRAP_MINIMUM }) };
};

// The year starts in Israel a few hours before it does in UTC.
const getFetchWindow = (year: number) => ({
  from: new Date(Date.UTC(year, 0, 1) - DAY_MS),
  to: new Date(Date.UTC(year + 1, 0, 1)),
});

const toWrapEntry = (row: transactionRepository.YearWrapRow): WrapEntry => ({
  day: toIsraelDay(row.date),
  type: row.type,
  amount: fromCents(row.amount),
  name: row.name ?? '',
  isRecurring: Boolean(row.templateId),
  isAwaitingApproval: row.isAwaitingApproval,
  isBalancingEntry: row.isBalancingEntry,
});

const toIsraelDay = (date: Date): string => dayjs(date).tz(ISRAEL_TZ).format('YYYY-MM-DD');
