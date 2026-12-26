import { hasEnoughForWrap, MIN_MONTHS_FOR_FULL_WRAP, WRAP_MINIMUM } from './buildWrap';
import { daysBetween, distinctSorted, toMonth } from './days';
import type { WrapEntry } from './types';

export interface YearWrapEntry extends Pick<
  WrapEntry,
  'day' | 'type' | 'isRecurring' | 'isAwaitingApproval' | 'isBalancingEntry'
> {
  isImported: boolean;
}

// Ordered from the least to the most story we can tell.
export const YEAR_WRAP_KINDS = ['empty', 'notEnough', 'short', 'full'] as const;

export type YearWrapKind = (typeof YEAR_WRAP_KINDS)[number];

/** Counts only, for the usage report: who gets which wrap, without what they bought. */
export interface YearWrapProfile {
  kind: YearWrapKind;
  everydayExpenses: number;
  recurringExpenses: number;
  spendingDays: number;
  spendingMonths: number;
  joinedMidYear: boolean;
  hasLongGap: boolean;
  isQuietLately: boolean;
  hasImport: boolean;
  hasRegularIncome: boolean;
}

const MID_YEAR_FIRST_MONTH = 7;
const LONG_GAP_DAYS = 60;
const QUIET_LATELY_DAYS = 90;

export const buildYearWrapProfile = (
  entries: YearWrapEntry[],
  year: number,
  asOf: string
): YearWrapProfile => {
  const counted = entries.filter((entry) => isCounted(entry, year, asOf));
  const expenses = counted.filter((entry) => entry.type === 'Expense');
  const everyday = expenses.filter((entry) => !entry.isRecurring);
  const days = distinctSorted(expenses.map((entry) => entry.day));
  const months = distinctSorted(days.map(toMonth));
  // Recurring bills keep being recorded after someone leaves, so only their own entries show they were here.
  const ownDays = distinctSorted(everyday.map((entry) => entry.day));
  const incomeMonths = distinctSorted(
    counted.filter((entry) => entry.type === 'Income').map((entry) => toMonth(entry.day))
  );

  return {
    kind: pickKind(expenses, everyday),
    everydayExpenses: everyday.length,
    recurringExpenses: expenses.length - everyday.length,
    spendingDays: days.length,
    spendingMonths: months.length,
    joinedMidYear: days.length > 0 && Number(days[0].slice(5, 7)) >= MID_YEAR_FIRST_MONTH,
    hasLongGap: ownDays.some(
      (day, i) => i > 0 && daysBetween(ownDays[i - 1], day) >= LONG_GAP_DAYS
    ),
    isQuietLately:
      days.length > 0 &&
      (ownDays.length === 0 || daysBetween(ownDays[ownDays.length - 1], asOf) >= QUIET_LATELY_DAYS),
    hasImport: counted.some((entry) => entry.isImported),
    hasRegularIncome: months.length > 0 && incomeMonths.length > months.length / 2,
  };
};

const isCounted = (entry: YearWrapEntry, year: number, asOf: string): boolean =>
  entry.day.startsWith(`${year}-`) &&
  entry.day <= asOf &&
  entry.type !== 'Transfer' &&
  !entry.isAwaitingApproval &&
  !entry.isBalancingEntry;

const pickKind = (expenses: YearWrapEntry[], everyday: YearWrapEntry[]): YearWrapKind => {
  if (expenses.length === 0) {
    return 'empty';
  }

  if (!hasEnoughForWrap(everyday, WRAP_MINIMUM)) {
    return 'notEnough';
  }

  return new Set(everyday.map((entry) => toMonth(entry.day))).size < MIN_MONTHS_FOR_FULL_WRAP
    ? 'short'
    : 'full';
};
