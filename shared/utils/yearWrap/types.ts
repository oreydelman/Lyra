export interface WrapEntry {
  /** 'YYYY-MM-DD' of the purchase. */
  day: string;
  type: 'Income' | 'Expense' | 'Transfer';
  /** What was paid, in display units. Always positive for an expense. */
  amount: number;
  name: string;
  /** Recorded by a saved recurring bill rather than by the person. */
  isRecurring?: boolean;
  isInstallment?: boolean;
  isAwaitingApproval?: boolean;
  isBalancingEntry?: boolean;
}

export type WrapPeriodKind = 'week' | 'month' | 'months' | 'year';

export interface WrapPeriod {
  kind: WrapPeriodKind;
  from: string;
  to: string;
  /** Null when the purchases cross from one calendar year to the next. */
  year: number | null;
}

export interface RepeatingCharge {
  name: string;
  monthlyAmount: number;
}

export interface MonthTotal {
  /** 'YYYY-MM' */
  month: string;
  total: number;
}

export interface WrapPace {
  unit: 'day' | 'week' | 'month';
  purchases: number;
}

export interface CountScreen {
  kind: 'count';
  purchases: number;
  options: number[];
  /** Null when purchases were too rare to give a rate. */
  pace: WrapPace | null;
}

export interface PlaceScreen {
  kind: 'place';
  name: string;
  visits: number;
  /** Three names to guess from, or none when there is nothing fair to guess. */
  choices: string[];
}

export interface WeekdayScreen {
  kind: 'weekday';
  /** 0 is Sunday. */
  weekday: number;
  purchases: number;
  byWeekday: number[];
}

export interface BigDayScreen {
  kind: 'bigDay';
  day: string;
  purchases: number;
}

export interface MonthsScreen {
  kind: 'months';
  busiest: MonthTotal;
  calmest: MonthTotal | null;
  totals: MonthTotal[];
  leavesOutBills: boolean;
}

export interface RepeatsScreen {
  kind: 'repeats';
  count: number;
  monthlyTotal: number;
  largest: RepeatingCharge[];
}

export type WrapScreen =
  CountScreen | PlaceScreen | WeekdayScreen | BigDayScreen | MonthsScreen | RepeatsScreen;

/** The numbers the engraving is drawn from. Each value is a share of the largest one, 0 to 1. */
export interface WrapPattern {
  weekdays: number[];
  months: number[];
  purchases: number;
}

export interface ReadyWrap {
  kind: 'ready';
  period: WrapPeriod;
  purchases: number;
  places: number;
  screens: WrapScreen[];
  pattern: WrapPattern;
}

export interface NotEnoughWrap {
  kind: 'notEnough';
  purchases: number;
  hasRecurringBills: boolean;
}

export type Wrap = ReadyWrap | NotEnoughWrap;

export interface YearWrapResponse {
  year: number;
  wrap: Wrap;
}

export interface WrapMinimum {
  purchases: number;
  days: number;
}
