import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';

import { isBeforeBillingDay } from '@/utils/entities/cardCycle';

describe('isBeforeBillingDay', () => {
  it('is true up to the day before the billing day', () => {
    expect(isBeforeBillingDay(dayjs('2026-11-09'), 10)).toBe(true);
    expect(isBeforeBillingDay(dayjs('2026-11-10'), 10)).toBe(false);
    expect(isBeforeBillingDay(dayjs('2026-11-11'), 10)).toBe(false);
  });

  it('counts the last day of a short month as the billing day of a card billed on the 31st', () => {
    expect(isBeforeBillingDay(dayjs('2027-02-27'), 31)).toBe(true);
    expect(isBeforeBillingDay(dayjs('2027-02-28'), 31)).toBe(false);
    expect(isBeforeBillingDay(dayjs('2027-01-30'), 31)).toBe(true);
  });
});
