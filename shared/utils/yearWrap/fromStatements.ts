import type { ParsedRow, ParsedStatement } from '../statement/parseStatement';
import { toYear } from './days';
import type { WrapEntry } from './types';

const MAIN_YEAR_SHARE = 0.8;

const CARD_COMPANY_WORDS = new Set([
  'ישראכרט',
  'כאל',
  'מקס',
  'ויזה',
  'אמריקן',
  'אמקס',
  'דיינרס',
  'max',
  'cal',
  'visa',
  'amex',
  'diners',
  'mastercard',
  'isracard',
]);
const CARD_BILL_PHRASES = ['לאומי קארד', 'כרטיס אשראי', 'כרטיסי אשראי', 'american express'];

/** The purchases in the files a person chose, ready for a wrap. */
export const toWrapEntries = (statements: ParsedStatement[]): WrapEntry[] => {
  const files = statements.map(({ rows, format }) =>
    format === 'bank-statement' ? rows.filter((row) => !isCardBill(row.name)) : rows
  );

  return keepMainYear(mergeFiles(files).map(toEntry));
};

/**
 * In a bank file the monthly card bill is one line that stands for many purchases, and those are
 * already in the card file.
 */
const isCardBill = (name: string): boolean => {
  const lowered = name.toLowerCase();

  return (
    CARD_BILL_PHRASES.some((phrase) => lowered.includes(phrase)) ||
    lowered.split(/[^a-zא-ת]+/).some((word) => CARD_COMPANY_WORDS.has(word))
  );
};

/**
 * Files overlap: the same month can be exported twice, and a purchase in installments appears in
 * every monthly file with its original date. Two equal rows inside one file are two real purchases.
 */
const mergeFiles = (files: ParsedRow[][]): ParsedRow[] => {
  const merged = new Map<string, ParsedRow[]>();

  files.forEach((rows) => {
    const inThisFile = new Map<string, ParsedRow[]>();
    rows.forEach((row) => {
      const key = toRowKey(row);
      const same = inThisFile.get(key) ?? [];
      inThisFile.set(key, row.isInstallment ? [row] : [...same, row]);
    });
    inThisFile.forEach((same, key) => {
      if (same.length > (merged.get(key)?.length ?? 0)) {
        merged.set(key, same);
      }
    });
  });

  return [...merged.values()].flat();
};

// An installment's amount can differ by a few agorot between months, so it is left out of the key.
const toRowKey = ({ date, name, amount, card, isInstallment }: ParsedRow): string =>
  [date, name, card ?? '', isInstallment ? 'installment' : amount].join('|');

const toEntry = ({ date, name, amount, isInstallment }: ParsedRow): WrapEntry => ({
  day: date,
  type: amount > 0 ? 'Expense' : 'Income',
  amount: Math.abs(amount),
  name,
  isInstallment,
});

/** A few leftovers from last December should not turn one person's 2026 into "2025-2026". */
const keepMainYear = (entries: WrapEntry[]): WrapEntry[] => {
  const counts = new Map<number, number>();
  entries.forEach(({ day }) => counts.set(toYear(day), (counts.get(toYear(day)) ?? 0) + 1));
  const [main] = [...counts].sort((a, b) => b[1] - a[1]);

  if (!main || main[1] < entries.length * MAIN_YEAR_SHARE) {
    return entries;
  }

  return entries.filter(({ day }) => toYear(day) === main[0]);
};
