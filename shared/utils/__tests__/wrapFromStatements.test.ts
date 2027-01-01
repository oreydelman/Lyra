import { describe, expect, it } from 'vitest';

import type { ParsedRow, ParsedStatement } from '../statement/parseStatement';
import { getWrapSeason, toWrapEntries } from '../yearWrap';

const row = (date: string, extra: Partial<ParsedRow> = {}): ParsedRow => ({
  date,
  name: 'Cafe',
  amount: 20,
  card: null,
  ...extra,
});

const file = (rows: ParsedRow[], format: ParsedStatement['format'] = 'credit-card') => ({
  rows,
  format,
  warnings: [],
});

describe('toWrapEntries', () => {
  it('keeps two equal purchases in one file and drops the same file added twice', () => {
    const twoCoffees = [row('2026-03-01'), row('2026-03-01')];

    expect(toWrapEntries([file(twoCoffees), file(twoCoffees)])).toHaveLength(2);
  });

  it('counts a purchase in installments once, across monthly files', () => {
    const payment = (amount: number) =>
      row('2026-01-10', { name: 'Sofa', amount, isInstallment: true });

    expect(
      toWrapEntries([file([payment(300)]), file([payment(300.02)]), file([payment(299.98)])])
    ).toHaveLength(1);
  });

  it('leaves the card bill out of a bank file, but not out of a card file', () => {
    const rows = [
      row('2026-03-10', { name: 'ישראכרט בע"מ', amount: 4000 }),
      row('2026-03-11', { name: 'חיוב כרטיס אשראי', amount: 900 }),
      row('2026-03-12', { name: 'מקסיקני' }),
    ];

    expect(toWrapEntries([file(rows, 'bank-statement')]).map((entry) => entry.name)).toEqual([
      'מקסיקני',
    ]);
    expect(toWrapEntries([file(rows)])).toHaveLength(3);
  });

  it('marks money coming back as income', () => {
    expect(toWrapEntries([file([row('2026-03-01', { amount: -35 })])])[0]).toMatchObject({
      type: 'Income',
      amount: 35,
    });
  });

  it('drops leftovers of another year but keeps a file that really covers two', () => {
    const purchasesIn = (year: number, count: number) =>
      Array.from({ length: count }, (_, i) => row(`${year}-05-${String(i + 1).padStart(2, '0')}`));

    expect(toWrapEntries([file([...purchasesIn(2025, 2), ...purchasesIn(2026, 20)])])).toHaveLength(
      20
    );
    expect(
      toWrapEntries([file([...purchasesIn(2025, 10), ...purchasesIn(2026, 20)])])
    ).toHaveLength(30);
  });
});

describe('getWrapSeason', () => {
  it.each([
    ['2026-12-19', 2025, false, false],
    ['2026-12-20', 2026, true, true],
    ['2027-01-07', 2026, true, true],
    ['2027-01-08', 2026, true, false],
    ['2027-01-31', 2026, true, false],
    ['2027-02-01', 2026, false, false],
    ['2027-02-05', 2026, false, false],
    ['2027-12-20', 2027, true, true],
    ['2031-12-31', 2031, true, true],
  ])('%s sums up %i, open: %s, announced: %s', (today, year, isOpen, isAnnounced) => {
    expect(getWrapSeason(today)).toEqual({ year, isOpen, isAnnounced });
  });
});
