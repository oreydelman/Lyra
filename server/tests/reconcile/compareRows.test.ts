import { describe, expect, it } from 'vitest';

import {
  isStatementFinal,
  splitCardBills,
  toMissingRows,
} from '../../src/services/reconcile/compareRows';
import { markInstallments } from '../../src/services/reconcile/installments';

const card = { id: 'card', billingDay: 10 };
const context = {
  cards: [card, { id: 'second', billingDay: 2, lastFourDigits: '4321' }],
  defaultCard: card,
  bankMethodId: 'bank',
  checkpointDate: new Date('2026-11-05'),
  now: new Date('2026-12-03'),
};
const row = (date: string, cardDigits: string | null = null, amount = 100) => ({
  date,
  name: 'shop',
  amount,
  card: cardDigits,
});

describe('toMissingRows', () => {
  it('splits rows by when the bank is charged', () => {
    const rows = toMissingRows(
      [row('2026-10-01'), row('2026-10-20'), row('2026-11-20')],
      'card',
      context
    );

    expect(rows.map(m => m.chargeState)).toEqual(['beforeCheckpoint', 'charged', 'upcoming']);
  });

  it('uses the card matching the last four digits', () => {
    const [missing] = toMissingRows([row('2026-11-20', '4321')], 'card', context);

    expect(missing).toMatchObject({
      paymentMethodId: 'second',
      chargeDate: '2026-12-02',
      chargeState: 'charged',
    });
  });

  it('charges bank rows on their own day', () => {
    const [missing] = toMissingRows([row('2026-12-01')], 'bank', context);

    expect(missing).toMatchObject({ paymentMethodId: 'bank', chargeDate: '2026-12-01' });
  });
});

describe('splitCardBills', () => {
  it("skips a bank debit that equals a billing day's card total", () => {
    const cardRows = toMissingRows(
      [row('2026-10-20', null, 60), row('2026-10-25', null, 40)],
      'card',
      context
    );
    const bankRows = toMissingRows(
      [
        { ...row('2026-11-10', null, 100), name: 'transfer' },
        { ...row('2026-11-20', null, 100), name: 'groceries' },
      ],
      'bank',
      context
    );
    const { cardBills, bankRows: kept } = splitCardBills(bankRows, cardRows, []);

    expect(cardBills.map(bill => bill.name)).toEqual(['transfer']);
    expect(kept.map(bankRow => bankRow.name)).toEqual(['groceries']);
  });

  it('keeps bank debits that match no card total', () => {
    const bankRows = toMissingRows([row('2026-11-20', null, 37)], 'bank', context);

    expect(splitCardBills(bankRows, [], []).bankRows).toHaveLength(1);
  });
});

describe('isStatementFinal', () => {
  it('is not final when purchases are newer than the last billing day', () => {
    const rows = toMissingRows([row('2026-11-25')], 'card', context);

    expect(isStatementFinal(rows, context)).toBe(false);
  });

  it('is final when every purchase is from a closed cycle', () => {
    const rows = toMissingRows([row('2026-11-05')], 'card', context);

    expect(isStatementFinal(rows, context)).toBe(true);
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
