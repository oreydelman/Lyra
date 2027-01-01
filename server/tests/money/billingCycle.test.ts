import { describe, expect, it } from 'vitest';

import { getEffectiveBalanceDate, getEffectiveMonth } from '../../src/utils/transaction';
import { ACCOUNT_ID, creditCard, expense, OTHER_ACCOUNT_ID, transfer } from '../balance/fixtures';

const onCard = (isoDay: string, billingDay: number) =>
  expense(10, isoDay, { paymentMethod: creditCard(billingDay) });

const monthOf = (isoDay: string, billingDay: number) => {
  const { year, month } = getEffectiveMonth(onCard(isoDay, billingDay));

  return `${year}-${String(month + 1).padStart(2, '0')}`;
};

const chargedOn = (isoDay: string, billingDay: number) =>
  getEffectiveBalanceDate(onCard(isoDay, billingDay)).toISOString().slice(0, 10);

describe('card cycle: which budget month a purchase belongs to', () => {
  it('belongs to the previous month the day before the billing day', () => {
    expect(monthOf('2026-11-09', 10)).toBe('2026-10');
  });

  it('belongs to the current month on the billing day itself', () => {
    expect(monthOf('2026-11-10', 10)).toBe('2026-11');
  });

  it('belongs to the current month after the billing day', () => {
    expect(monthOf('2026-11-11', 10)).toBe('2026-11');
  });

  it('crosses the year boundary', () => {
    expect(monthOf('2027-01-03', 10)).toBe('2026-12');
  });

  it('billing day 1 never pushes a purchase back', () => {
    expect(monthOf('2026-11-01', 1)).toBe('2026-11');
  });

  it('ignores the card cycle for transfers', () => {
    const tx = { ...transfer(10, '2026-11-03', ACCOUNT_ID, OTHER_ACCOUNT_ID), paymentMethod: creditCard(10) };

    expect(getEffectiveMonth(tx)).toEqual({ year: 2026, month: 10 });
  });

  it('lets the card cycle win over belongToPreviousMonth', () => {
    const tx = expense(10, '2026-11-20', {
      belongToPreviousMonth: true,
      paymentMethod: creditCard(10),
    });

    expect(getEffectiveMonth(tx)).toEqual({ year: 2026, month: 10 });
  });

  it('treats a debit method as having no cycle', () => {
    const tx = expense(10, '2026-11-03', {
      paymentMethod: { ...creditCard(10), type: 'Debit' } as never,
    });

    expect(getEffectiveMonth(tx)).toEqual({ year: 2026, month: 10 });
  });
});

describe('card cycle: the day the money leaves the account', () => {
  it('charges on the billing day of the same month when bought before it', () => {
    expect(chargedOn('2026-11-09', 10)).toBe('2026-11-10');
  });

  it('charges next month when bought on the billing day', () => {
    expect(chargedOn('2026-11-10', 10)).toBe('2026-12-10');
  });

  it('charges next month when bought after the billing day', () => {
    expect(chargedOn('2026-11-25', 10)).toBe('2026-12-10');
  });

  it('rolls December purchases into January of the next year', () => {
    expect(chargedOn('2026-12-20', 10)).toBe('2027-01-10');
  });

  it('charges a non-card row on its own date', () => {
    expect(getEffectiveBalanceDate(expense(10, '2026-11-25')).toISOString()).toBe(
      '2026-11-25T00:00:00.000Z'
    );
  });

  it('clamps a billing day that the charge month does not have', () => {
    expect(chargedOn('2026-01-31', 31)).toBe('2026-02-28');
    expect(chargedOn('2028-01-31', 31)).toBe('2028-02-29');
  });

  // The API only takes 1 to 28 since April 2026, but older cards can still have 29 to 31.
  it('clamps a billing day the purchase month does not have', () => {
    expect(chargedOn('2026-04-29', 31)).toBe('2026-04-30');
    expect(chargedOn('2027-02-10', 31)).toBe('2027-02-28');
    expect(chargedOn('2027-02-10', 30)).toBe('2027-02-28');
    expect(chargedOn('2027-02-10', 29)).toBe('2027-02-28');
    expect(chargedOn('2028-02-10', 30)).toBe('2028-02-29');
  });

  it('counts the last day of a short month as the billing day', () => {
    expect(chargedOn('2026-04-30', 31)).toBe('2026-05-31');
    expect(monthOf('2026-04-30', 31)).toBe('2026-04');
    expect(chargedOn('2027-02-28', 30)).toBe('2027-03-30');
    expect(monthOf('2027-02-28', 30)).toBe('2027-02');
  });

  it('always charges a purchase in the month after its budget month', () => {
    for (let billingDay = 1; billingDay <= 31; billingDay++) {
      for (let day = 0; day < 731; day++) {
        const bought = new Date(Date.UTC(2027, 0, 1 + day)).toISOString().slice(0, 10);
        const { year, month } = getEffectiveMonth(onCard(bought, billingDay));
        const lastDay = new Date(Date.UTC(year, month + 2, 0)).getUTCDate();
        const expected = new Date(Date.UTC(year, month + 1, Math.min(billingDay, lastDay)));

        expect(chargedOn(bought, billingDay), `bought ${bought}, billed on ${billingDay}`).toBe(
          expected.toISOString().slice(0, 10)
        );
      }
    }
  });

  it('is stable for a purchase dated on the Israel DST switch day', () => {
    expect(chargedOn('2026-03-27', 10)).toBe('2026-04-10');
  });
});
