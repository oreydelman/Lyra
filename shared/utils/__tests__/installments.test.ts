import { describe, expect, it } from 'vitest';

import { getLastInstallmentDay } from '../installments';

describe('getLastInstallmentDay', () => {
  it.each([
    ['2026-12-24', 3, '2027-02-24'],
    ['2027-01-31', 2, '2027-02-28'],
    ['2027-01-31', 3, '2027-03-31'],
    ['2027-11-30', 4, '2028-02-29'],
    ['2026-12-01', 120, '2036-11-01'],
  ])('%s with %s payments ends on %s', (firstDay, count, expected) => {
    expect(getLastInstallmentDay(firstDay, count)).toBe(expected);
  });
});
