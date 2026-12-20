import { describe, expect, it } from 'vitest';

import { findMissingRows } from '../../src/services/reconcile/compareRows';
import { markInstallments } from '../../src/services/reconcile/installments';

const card = { id: 'card', billingDay: 10 };
const context = {
  cards: [card, { id: 'second', billingDay: 2, lastFourDigits: '4321' }],
  defaultCard: card,
  checkpointDate: new Date('2026-11-05'),
  now: new Date('2026-12-03'),
};
const row = (date: string, cardDigits: string | null = null) => ({
  date,
  name: 'shop',
  amount: 100,
  card: cardDigits,
});

describe('findMissingRows', () => {
  it('splits rows by when the bank is charged', () => {
    const { missing } = findMissingRows(
      [row('2026-10-01'), row('2026-10-20'), row('2026-11-20')],
      [],
      context
    );

    expect(missing.map(m => m.chargeState)).toEqual(['beforeCheckpoint', 'charged', 'upcoming']);
  });

  it('uses the card matching the last four digits', () => {
    const { missing } = findMissingRows([row('2026-11-20', '4321')], [], context);

    expect(missing[0]).toMatchObject({
      paymentMethodId: 'second',
      chargeDate: '2026-12-02',
      chargeState: 'charged',
    });
  });
});

describe('markInstallments', () => {
  it('flags noted rows and purchases older than one statement', () => {
    const rows = markInstallments([
      row('2026-11-28'),
      { ...row('2026-11-01'), isInstallment: true },
      row('2026-06-01'),
    ]);

    expect(rows.map(r => r.statementDate)).toEqual([undefined, '2026-11-28', '2026-11-28']);
  });
});
