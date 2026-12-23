import { fromCents, toCents } from '../money';

export type BillingDay = 2 | 10 | 15 | 20;

export type SalaryRelation =
  | { kind: 'before'; days: number }
  | { kind: 'sameDay' }
  | { kind: 'after'; days: number; isMinimum: boolean };

export interface BillingDateInput {
  salaryDay: number;
  salaryAmount: number;
  chargeDay: BillingDay;
  chargeAmount: number;
  rentDay: number;
  rentAmount: number;
  openingBalance: number;
}

export interface LowestBalance {
  amount: number;
  day: number;
}

export interface BillingDateOption {
  day: BillingDay;
  relation: SalaryRelation;
  lowestBalance: LowestBalance;
}

export type CurrentDateFit = 'best' | 'fine' | 'risky';

export interface BillingDateResult {
  current: BillingDateOption;
  currentFit: CurrentDateFit;
  recommended: BillingDateOption;
  recommendedWithoutTwentieth: BillingDateOption;
  options: BillingDateOption[];
}

export const BILLING_DAYS: BillingDay[] = [2, 10, 15, 20];

// Isracard advises leaving two to three days between the income and the charge.
export const MIN_DAYS_AFTER_SALARY = 2;

const MONTH_LENGTHS = [28, 29, 30, 31];
const LONGEST_MONTH = 31;

export const compareBillingDates = (input: BillingDateInput): BillingDateResult => {
  const options = BILLING_DAYS.map(day => buildOption(day, input));
  const withoutTwentieth = options.filter(option => option.day !== 20);
  const current = options.find(option => option.day === input.chargeDay) ?? options[0];
  const recommended = findFirstSafeOption(options, input.salaryDay);

  return {
    current,
    currentFit: getCurrentDateFit(current, recommended),
    recommended,
    recommendedWithoutTwentieth: findFirstSafeOption(withoutTwentieth, input.salaryDay),
    options,
  };
};

const buildOption = (day: BillingDay, input: BillingDateInput): BillingDateOption => ({
  day,
  relation: getSalaryRelation(input.salaryDay, day),
  lowestBalance: findLowestBalance({ ...input, chargeDay: day }),
});

const getCurrentDateFit = (
  current: BillingDateOption,
  recommended: BillingDateOption
): CurrentDateFit => {
  if (current.day === recommended.day) {
    return 'best';
  }

  const { relation } = current;

  return relation.kind === 'after' && relation.days >= MIN_DAYS_AFTER_SALARY ? 'fine' : 'risky';
};

const findFirstSafeOption = (options: BillingDateOption[], salaryDay: number): BillingDateOption => {
  const waits = options.map(option => ({
    option,
    days: getShortestWait(salaryDay, option.day),
  }));
  const safe = waits.filter(({ days }) => days >= MIN_DAYS_AFTER_SALARY);

  return safe.reduce((best, candidate) => (candidate.days < best.days ? candidate : best)).option;
};

// People read the calendar, not the cycle: a charge on the 2nd follows a salary on the 28th, but
// comes before a salary on the 10th.
export const getSalaryRelation = (salaryDay: number, chargeDay: number): SalaryRelation => {
  if (chargeDay === salaryDay) {
    return { kind: 'sameDay' };
  }

  const shortestWait = getShortestWait(salaryDay, chargeDay);

  if (chargeDay > salaryDay) {
    return { kind: 'after', days: shortestWait, isMinimum: false };
  }

  const daysBefore = salaryDay - chargeDay;

  if (daysBefore <= shortestWait) {
    return { kind: 'before', days: daysBefore };
  }

  return { kind: 'after', days: shortestWait, isMinimum: true };
};

export const getDaysFromSalaryToCharge = (
  salaryDay: number,
  chargeDay: number,
  daysInMonth: number
): number => {
  const paidOn = Math.min(salaryDay, daysInMonth);

  if (chargeDay >= paidOn) {
    return chargeDay - paidOn;
  }

  return daysInMonth - paidOn + chargeDay;
};

const getShortestWait = (salaryDay: number, chargeDay: number): number =>
  Math.min(...MONTH_LENGTHS.map(length => getDaysFromSalaryToCharge(salaryDay, chargeDay, length)));

export const findLowestBalance = (
  input: BillingDateInput,
  daysInMonth: number = LONGEST_MONTH
): LowestBalance => {
  const movements = [
    { day: input.salaryDay, cents: toCents(input.salaryAmount) },
    { day: input.chargeDay, cents: -toCents(input.chargeAmount) },
    { day: input.rentDay, cents: -toCents(input.rentAmount) },
  ];

  let balance = toCents(input.openingBalance);
  let lowest: LowestBalance | null = null;

  for (let day = 1; day <= daysInMonth; day++) {
    balance += sumMovementsOn(movements, day, daysInMonth);

    if (lowest === null || balance < toCents(lowest.amount)) {
      lowest = { amount: fromCents(balance), day };
    }
  }

  return lowest ?? { amount: input.openingBalance, day: 1 };
};

const sumMovementsOn = (
  movements: { day: number; cents: number }[],
  day: number,
  daysInMonth: number
): number =>
  movements
    .filter(movement => Math.min(movement.day, daysInMonth) === day)
    .reduce((sum, movement) => sum + movement.cents, 0);
