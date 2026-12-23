import { BILLING_DAYS, BillingDateInput, BillingDay } from './billingDate';

export interface BillingDateFormValues {
  salaryDay: number;
  salaryAmount: number | null;
  chargeDay: string;
  chargeAmount: number | null;
  rentDay: number;
  rentAmount: number | null;
  openingBalance: number | null;
}

export const BILLING_DATE_DEFAULTS: BillingDateFormValues = {
  salaryDay: 10,
  salaryAmount: 14_000,
  chargeDay: '2',
  chargeAmount: 5_000,
  rentDay: 1,
  rentAmount: 4_500,
  openingBalance: 6_000,
};

export const LAST_DAY_OF_MONTH = 31;

export const toBillingDateInput = (values: Partial<BillingDateFormValues>): BillingDateInput => ({
  salaryDay: toDayOfMonth(values.salaryDay, BILLING_DATE_DEFAULTS.salaryDay),
  salaryAmount: Math.max(values.salaryAmount ?? 0, 0),
  chargeDay: toBillingDay(values.chargeDay),
  chargeAmount: Math.max(values.chargeAmount ?? 0, 0),
  rentDay: toDayOfMonth(values.rentDay, BILLING_DATE_DEFAULTS.rentDay),
  rentAmount: Math.max(values.rentAmount ?? 0, 0),
  openingBalance: values.openingBalance ?? 0,
});

const toBillingDay = (value: string | undefined): BillingDay =>
  BILLING_DAYS.find(day => String(day) === value) ?? BILLING_DAYS[0];

const toDayOfMonth = (value: number | null | undefined, fallback: number): number => {
  if (!value) {
    return fallback;
  }

  return Math.min(Math.max(Math.round(value), 1), LAST_DAY_OF_MONTH);
};
