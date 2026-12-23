import { describe, expect, it } from 'vitest';

import {
  BillingDateInput,
  compareBillingDates,
  findLowestBalance,
  getDaysFromSalaryToCharge,
  getSalaryRelation,
} from '../billingDate';
import { BILLING_DATE_DEFAULTS, toBillingDateInput } from '../billingDateForm';

const input: BillingDateInput = {
  salaryDay: 10,
  salaryAmount: 14_000,
  chargeDay: 2,
  chargeAmount: 5_000,
  rentDay: 1,
  rentAmount: 4_500,
  openingBalance: 6_000,
};

describe('getDaysFromSalaryToCharge', () => {
  it('counts inside the same month', () => {
    expect(getDaysFromSalaryToCharge(10, 15, 30)).toBe(5);
  });

  it('crosses the end of the month by the real month length', () => {
    expect(getDaysFromSalaryToCharge(28, 2, 28)).toBe(2);
    expect(getDaysFromSalaryToCharge(28, 2, 29)).toBe(3);
    expect(getDaysFromSalaryToCharge(28, 2, 30)).toBe(4);
    expect(getDaysFromSalaryToCharge(28, 2, 31)).toBe(5);
  });

  it('pays a salary set for the 31st on the last day of a shorter month', () => {
    expect(getDaysFromSalaryToCharge(31, 2, 31)).toBe(2);
    expect(getDaysFromSalaryToCharge(31, 2, 30)).toBe(2);
    expect(getDaysFromSalaryToCharge(31, 2, 28)).toBe(2);
  });

  it('is zero on the same day', () => {
    expect(getDaysFromSalaryToCharge(10, 10, 31)).toBe(0);
  });
});

describe('getSalaryRelation', () => {
  it('says the charge comes before a salary later in the month', () => {
    expect(getSalaryRelation(10, 2)).toEqual({ kind: 'before', days: 8 });
    expect(getSalaryRelation(20, 10)).toEqual({ kind: 'before', days: 10 });
  });

  it('says the charge follows a salary from the end of the previous month', () => {
    expect(getSalaryRelation(28, 2)).toEqual({ kind: 'after', days: 2, isMinimum: true });
    expect(getSalaryRelation(31, 10)).toEqual({ kind: 'after', days: 10, isMinimum: true });
  });

  it('gives an exact number of days inside one month', () => {
    expect(getSalaryRelation(9, 10)).toEqual({ kind: 'after', days: 1, isMinimum: false });
  });

  it('flags the same day', () => {
    expect(getSalaryRelation(10, 10)).toEqual({ kind: 'sameDay' });
  });
});

describe('findLowestBalance', () => {
  it('goes into minus when the charge comes before the salary', () => {
    expect(findLowestBalance(input)).toEqual({ amount: -3_500, day: 2 });
  });

  it('stays above zero when the same charge comes after the salary', () => {
    expect(findLowestBalance({ ...input, chargeDay: 15 })).toEqual({ amount: 1_500, day: 1 });
  });

  it('nets a salary and a charge that land on the same day', () => {
    expect(findLowestBalance({ ...input, chargeDay: 10 })).toEqual({ amount: 1_500, day: 1 });
  });

  it('still counts a rent set for the 31st in a 28 day month', () => {
    const lateRent = { ...input, chargeDay: 15 as const, rentDay: 31, openingBalance: -6_000 };

    expect(findLowestBalance(lateRent, 28)).toEqual({ amount: -6_000, day: 1 });
    expect(findLowestBalance({ ...lateRent, salaryAmount: 5_000 }, 28)).toEqual({
      amount: -10_500,
      day: 28,
    });
  });

  it('keeps agorot exact', () => {
    const cents = { ...input, openingBalance: 0.3, rentAmount: 0.1, chargeAmount: 0.2 };

    expect(findLowestBalance(cents)).toEqual({ amount: 0, day: 2 });
  });
});

describe('compareBillingDates', () => {
  const recommendedFor = (salaryDay: number) =>
    compareBillingDates({ ...input, salaryDay }).recommended.day;

  it('picks the first date at least two days after the salary', () => {
    expect(recommendedFor(1)).toBe(10);
    expect(recommendedFor(8)).toBe(10);
    expect(recommendedFor(9)).toBe(15);
    expect(recommendedFor(10)).toBe(15);
    expect(recommendedFor(14)).toBe(20);
    expect(recommendedFor(28)).toBe(2);
    expect(recommendedFor(31)).toBe(2);
  });

  it('offers another date for cards without the 20th', () => {
    const result = compareBillingDates({ ...input, salaryDay: 15 });

    expect(result.recommended.day).toBe(20);
    expect(result.recommendedWithoutTwentieth.day).toBe(2);
  });

  it('never recommends a date less than two days after any salary day', () => {
    for (let salaryDay = 1; salaryDay <= 31; salaryDay++) {
      const { recommended, recommendedWithoutTwentieth } = compareBillingDates({
        ...input,
        salaryDay,
      });

      [28, 29, 30, 31].forEach(length => {
        const days = [recommended, recommendedWithoutTwentieth].map(option =>
          getDaysFromSalaryToCharge(salaryDay, option.day, length)
        );

        expect(Math.min(...days)).toBeGreaterThanOrEqual(2);
      });
    }
  });

  it('rates the current date against the salary day', () => {
    const fitOf = (salaryDay: number, chargeDay: BillingDateInput['chargeDay']) =>
      compareBillingDates({ ...input, salaryDay, chargeDay }).currentFit;

    expect(fitOf(10, 15)).toBe('best');
    expect(fitOf(1, 15)).toBe('fine');
    expect(fitOf(10, 2)).toBe('risky');
    expect(fitOf(10, 10)).toBe('risky');
    expect(fitOf(9, 10)).toBe('risky');
  });

  it('returns the chosen date with its own numbers', () => {
    const { current, options } = compareBillingDates(input);

    expect(options.map(option => option.day)).toEqual([2, 10, 15, 20]);
    expect(current).toEqual({
      day: 2,
      relation: { kind: 'before', days: 8 },
      lowestBalance: { amount: -3_500, day: 2 },
    });
  });
});

describe('toBillingDateInput', () => {
  it('treats empty amounts as zero and keeps a negative opening balance', () => {
    const result = toBillingDateInput({
      ...BILLING_DATE_DEFAULTS,
      rentAmount: null,
      chargeAmount: null,
      openingBalance: -200,
    });

    expect(result.rentAmount).toBe(0);
    expect(result.chargeAmount).toBe(0);
    expect(result.openingBalance).toBe(-200);
  });

  it('reads the charge day from the toggle and falls back to a real date', () => {
    expect(toBillingDateInput({ chargeDay: '15' }).chargeDay).toBe(15);
    expect(toBillingDateInput({ chargeDay: '1' }).chargeDay).toBe(2);
  });

  it('keeps days inside a month', () => {
    expect(toBillingDateInput({ salaryDay: 45 }).salaryDay).toBe(31);
    expect(toBillingDateInput({ salaryDay: 0 }).salaryDay).toBe(10);
  });
});
