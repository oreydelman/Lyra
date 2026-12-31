import dayjs from 'dayjs';

import { CashTimelineDto, CashTimelineEntryDto } from '@/types/CashTimeline';

// Counting the current month, so two months end with next month.
export const FIRST_TIMELINE_MONTHS = 2;
export const TIMELINE_MONTHS_STEP = 2;
export const MAX_TIMELINE_MONTHS = 6;

export type BalanceStatus = 'positive' | 'belowZero' | 'pastLimit';

export interface TimelineRange extends CashTimelineDto {
  lastDay: string;
}

export interface DatedBalance {
  date: string;
  balance: number;
}

export interface TimelineMonth {
  month: string;
  entries: CashTimelineEntryDto[];
}

export const getTimelineLastDay = (today: string, monthCount: number) =>
  dayjs(today)
    .startOf('month')
    .add(monthCount - 1, 'month')
    .endOf('month')
    .format('YYYY-MM-DD');

export const listMonthStarts = (today: string, lastDay: string) => {
  const firstStart = dayjs(today).startOf('month').add(1, 'month');
  const count = dayjs(lastDay).startOf('month').diff(firstStart, 'month') + 1;

  return Array.from({ length: count }, (_, index) =>
    firstStart.add(index, 'month').format('YYYY-MM-DD')
  );
};

export const selectTimelineRange = (
  timeline: CashTimelineDto,
  monthCount: number
): TimelineRange => {
  const lastDay = getTimelineLastDay(timeline.today, monthCount);

  return {
    ...timeline,
    lastDay,
    entries: timeline.entries.filter(({ date }) => date <= lastDay),
  };
};

export const getBalanceStatus = (
  balance: number,
  overdraftLimit?: number | null
): BalanceStatus => {
  if (typeof overdraftLimit === 'number' && balance < -overdraftLimit) {
    return 'pastLimit';
  }

  return balance < 0 ? 'belowZero' : 'positive';
};

// The first day the balance gets that low, today included.
export const findLowestPoint = ({
  today,
  currentBalance,
  entries,
}: CashTimelineDto): DatedBalance =>
  entries.reduce<DatedBalance>(
    (lowest, { date, balance }) => (balance < lowest.balance ? { date, balance } : lowest),
    { date: today, balance: currentBalance }
  );

export const groupEntriesByMonth = (entries: CashTimelineEntryDto[]): TimelineMonth[] => {
  const months = new Map<string, CashTimelineEntryDto[]>();

  entries.forEach(entry => {
    const month = entry.date.slice(0, 7);
    months.set(month, [...(months.get(month) ?? []), entry]);
  });

  return [...months].map(([month, monthEntries]) => ({ month, entries: monthEntries }));
};

export interface BalanceStep extends DatedBalance {
  time: number;
  moment: 'now' | 'afterCharges' | 'endOfDay';
}

const toStep = (date: string, balance: number, moment: BalanceStep['moment']): BalanceStep => ({
  time: dayjs(date).valueOf(),
  date,
  balance,
  moment,
});

// Charges come first, so a day that also has income goes down before it goes up. Both ends are
// drawn, or the graph would hide how low that day gets.
const toDaySteps = (date: string, entries: CashTimelineEntryDto[]): BalanceStep[] => {
  const endOfDay = entries[entries.length - 1].balance;
  const afterCharges = entries.filter(({ amount }) => amount < 0).pop()?.balance;

  return [
    ...(afterCharges !== undefined && afterCharges !== endOfDay
      ? [toStep(date, afterCharges, 'afterCharges')]
      : []),
    toStep(date, endOfDay, 'endOfDay'),
  ];
};

export const buildBalanceSteps = ({
  today,
  currentBalance,
  entries,
  lastDay,
}: TimelineRange): BalanceStep[] => {
  const dates = [...new Set(entries.map(({ date }) => date))];
  const lastBalance = entries[entries.length - 1]?.balance ?? currentBalance;

  return [
    toStep(today, currentBalance, 'now'),
    ...dates.flatMap(date =>
      toDaySteps(
        date,
        entries.filter(entry => entry.date === date)
      )
    ),
    ...(dates.includes(lastDay) || today === lastDay
      ? []
      : [toStep(lastDay, lastBalance, 'endOfDay')]),
  ];
};

// Some air above and below, so the line and its dots never touch the edge of the graph.
const BOUNDS_PADDING = 0.07;

// Zero and the overdraft limit are always in view, so the graph shows how far away they are.
export const getBalanceBounds = (
  steps: DatedBalance[],
  overdraftLimit?: number | null
): [number, number] => {
  const levels = [0, -(overdraftLimit ?? 0), ...steps.map(({ balance }) => balance)];
  const lowest = Math.min(...levels);
  const highest = Math.max(...levels);
  const padding = (highest - lowest) * BOUNDS_PADDING || 1;

  return [lowest - padding, highest + padding];
};
