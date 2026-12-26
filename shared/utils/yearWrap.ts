export interface YearWrapEntry {
  /** 'YYYY-MM-DD' of the transaction date. */
  day: string;
  type: 'Income' | 'Expense' | 'Transfer';
  isRecurring: boolean;
  isImported: boolean;
  isAwaitingApproval?: boolean;
  isBalancingEntry?: boolean;
}

// Ordered from the least to the most story we can tell.
export const YEAR_WRAP_KINDS = [
  'empty',
  'tooLittle',
  'bills',
  'short',
  'monthly',
  'weekly',
  'daily',
] as const;

export type YearWrapKind = (typeof YEAR_WRAP_KINDS)[number];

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

export const YEAR_WRAP_RULES = {
  minEverydayExpenses: 10,
  minSpendingDays: 3,
  minBillMonths: 3,
  minMonthsForFullStory: 3,
  maxDaysAMonthForMonthly: 3,
  maxDaysAMonthForWeekly: 6,
  midYearFirstMonth: 7,
  longGapDays: 60,
  quietLatelyDays: 90,
} as const;

const DAY_MS = 24 * 60 * 60 * 1000;

export const buildYearWrapProfile = (
  entries: YearWrapEntry[],
  year: number,
  asOf: string
): YearWrapProfile => {
  const counted = entries.filter(entry => isCounted(entry, year, asOf));
  const expenses = counted.filter(entry => entry.type === 'Expense');
  const everyday = expenses.filter(entry => !entry.isRecurring);
  const recurring = expenses.filter(entry => entry.isRecurring);
  const days = distinctSorted(expenses.map(entry => entry.day));
  const months = distinctSorted(days.map(toMonth));
  // Recurring bills keep being recorded after someone leaves, so only their own entries show they were here.
  const ownDays = distinctSorted(everyday.map(entry => entry.day));
  const incomeMonths = distinctSorted(
    counted.filter(entry => entry.type === 'Income').map(entry => toMonth(entry.day))
  );

  return {
    kind: pickKind(everyday, recurring, days, months),
    everydayExpenses: everyday.length,
    recurringExpenses: recurring.length,
    spendingDays: days.length,
    spendingMonths: months.length,
    joinedMidYear:
      days.length > 0 && Number(days[0].slice(5, 7)) >= YEAR_WRAP_RULES.midYearFirstMonth,
    hasLongGap: ownDays.some(
      (day, i) => i > 0 && daysBetween(ownDays[i - 1], day) >= YEAR_WRAP_RULES.longGapDays
    ),
    isQuietLately:
      days.length > 0 &&
      (ownDays.length === 0 ||
        daysBetween(ownDays[ownDays.length - 1], asOf) >= YEAR_WRAP_RULES.quietLatelyDays),
    hasImport: counted.some(entry => entry.isImported),
    hasRegularIncome: months.length > 0 && incomeMonths.length > months.length / 2,
  };
};

const isCounted = (entry: YearWrapEntry, year: number, asOf: string): boolean =>
  entry.day.startsWith(`${year}-`) &&
  entry.day <= asOf &&
  entry.type !== 'Transfer' &&
  !entry.isAwaitingApproval &&
  !entry.isBalancingEntry;

const pickKind = (
  everyday: YearWrapEntry[],
  recurring: YearWrapEntry[],
  days: string[],
  months: string[]
): YearWrapKind => {
  if (days.length === 0) {
    return 'empty';
  }

  const billMonths = distinctSorted(recurring.map(entry => toMonth(entry.day)));

  if (billMonths.length >= YEAR_WRAP_RULES.minBillMonths && recurring.length > everyday.length) {
    return 'bills';
  }

  const everydayDays = distinctSorted(everyday.map(entry => entry.day));

  if (
    everyday.length < YEAR_WRAP_RULES.minEverydayExpenses ||
    everydayDays.length < YEAR_WRAP_RULES.minSpendingDays
  ) {
    return 'tooLittle';
  }

  if (months.length < YEAR_WRAP_RULES.minMonthsForFullStory) {
    return 'short';
  }

  return pickRhythm(everydayDays);
};

// Recurring bills are left out so that rent on the 1st does not make a monthly tracker look weekly.
const pickRhythm = (everydayDays: string[]): YearWrapKind => {
  const daysPerMonth = distinctSorted(everydayDays.map(toMonth)).map(
    month => everydayDays.filter(day => toMonth(day) === month).length
  );
  const typical = median(daysPerMonth);

  if (typical <= YEAR_WRAP_RULES.maxDaysAMonthForMonthly) {
    return 'monthly';
  }

  return typical <= YEAR_WRAP_RULES.maxDaysAMonthForWeekly ? 'weekly' : 'daily';
};

const toMonth = (day: string): string => day.slice(0, 7);

const distinctSorted = (values: string[]): string[] => [...new Set(values)].sort();

const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
