import { FixedExpenseKind } from '@lyra/shared';
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { Installment } from '../../types/Installment';
import { IRecurringTemplatePopulated } from '../../types/RecurringTemplate';
import { clampedDate } from '../transactions/buildVirtualTransactions';
import { getInstallment } from './installments';
import { isOccurrenceMonth, occurrencesPerYear } from './occurrence';

dayjs.extend(utc);

const MONTHS_IN_YEAR = 12;

export interface FixedExpense {
  template: IRecurringTemplatePopulated;
  // Null when the user never chose a kind, so the page can offer to classify it.
  kind: FixedExpenseKind | null;
  nextDate: Date;
  monthlyAmount: number;
  yearlyAmount: number;
  installment?: Installment;
}

export interface FixedExpenseList {
  items: FixedExpense[];
  totals: { monthly: number; yearly: number };
}

// Amounts stay in cents. Savings transfers are money kept, not money spent, so they're left out.
export const buildFixedExpenses = (
  templates: IRecurringTemplatePopulated[],
  today: Date
): FixedExpenseList => {
  const items = templates
    .filter(template => template.type === 'Expense' && template.category?.type !== 'Savings')
    .map(template => toFixedExpense(template, today))
    .filter((item): item is FixedExpense => item !== null)
    .sort((a, b) => a.nextDate.getTime() - b.nextDate.getTime());

  return { items, totals: { monthly: sumMonthly(items), yearly: sumYearly(items) } };
};

type Schedule = Pick<
  IRecurringTemplatePopulated,
  'frequency' | 'startDate' | 'endDate' | 'dayOfMonth' | 'skippedMonths'
>;

export const findNextOccurrence = (template: Schedule, today: Date): Date | null => {
  const startOfToday = dayjs.utc(today).startOf('day');
  const startMonth = dayjs.utc(template.startDate).startOf('month');
  const firstMonth = startMonth.isAfter(startOfToday) ? startMonth : startOfToday.startOf('month');

  for (let offset = 0; offset <= maxMonthsToNextOccurrence(template); offset++) {
    const date = getOccurrenceIn(template, firstMonth.add(offset, 'month'));

    if (date && !dayjs.utc(date).isBefore(startOfToday)) {
      return date;
    }
  }

  return null;
};

// Longest gap between occurrences is a year, and each deleted one can add another. One extra month
// covers clamping at month ends.
const maxMonthsToNextOccurrence = ({ skippedMonths = [] }: Schedule) =>
  MONTHS_IN_YEAR * (1 + skippedMonths.length) + 1;

const getOccurrenceIn = (template: Schedule, month: Dayjs): Date | null => {
  const isLeftOut =
    hasEnded(template.endDate, month) ||
    !isOccurrenceMonth(template.frequency, template.startDate, month) ||
    template.skippedMonths?.includes(month.format('YYYY-MM'));

  return isLeftOut ? null : clampedDate(month.year(), month.month(), template.dayOfMonth);
};

const toFixedExpense = (template: IRecurringTemplatePopulated, today: Date): FixedExpense | null => {
  const nextDate = findNextOccurrence(template, today);

  if (!nextDate) {
    return null;
  }

  return {
    template,
    kind: template.kind ?? null,
    nextDate,
    ...toSpending(template, today),
    installment: getInstallment(template, dayjs.utc(nextDate).format('YYYY-MM')),
  };
};

// Installments end, so a year of them is only what is left to pay, while each month still costs a
// full payment.
const toSpending = (template: IRecurringTemplatePopulated, today: Date) => {
  if (template.installmentCount) {
    return {
      monthlyAmount: template.amount,
      yearlyAmount: template.amount * countPaymentsInNextYear(template, today),
    };
  }

  const yearlyAmount = template.amount * occurrencesPerYear(template.frequency);

  return { monthlyAmount: Math.round(yearlyAmount / MONTHS_IN_YEAR), yearlyAmount };
};

const countPaymentsInNextYear = (template: Schedule, today: Date) => {
  const from = dayjs.utc(today).startOf('day');
  const to = from.add(1, 'year');
  const months = Array.from({ length: MONTHS_IN_YEAR + 1 }, (_, offset) =>
    from.startOf('month').add(offset, 'month')
  );

  return months
    .map(month => getOccurrenceIn(template, month))
    .filter(date => date && !dayjs.utc(date).isBefore(from) && dayjs.utc(date).isBefore(to)).length;
};

const sumYearly = (items: FixedExpense[]) =>
  items.reduce((total, item) => total + item.yearlyAmount, 0);

const sumMonthly = (items: FixedExpense[]) => {
  const installments = items.filter(item => item.installment);
  const ongoing = items.filter(item => !item.installment);
  const installmentsMonthly = installments.reduce((total, item) => total + item.monthlyAmount, 0);

  return Math.round(sumYearly(ongoing) / MONTHS_IN_YEAR) + installmentsMonthly;
};

const hasEnded = (endDate: Date | undefined, month: Dayjs) =>
  !!endDate && month.isAfter(dayjs.utc(endDate).startOf('month'));
