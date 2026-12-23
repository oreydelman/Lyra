import {
  fromCents,
  ReconcileCardTotals,
  ReconcileChargeState,
  ReconcileExtraRow,
  ReconcileFileKind,
  ReconcileFileRow,
  ReconcileMissingRow,
  ReconcilePair,
  toCents,
} from '@lyra/shared';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { getCardChargeDate } from '../../utils/transaction';
import { MatchFile, MatchLink, MatchLyra, matchRows } from './matchRows';

dayjs.extend(utc);

export interface ReconcileCard {
  id: string;
  billingDay: number | null;
  lastFourDigits?: string;
}

export interface LyraRow extends MatchLyra {
  paymentMethodId: string | null;
  isCard: boolean;
}

export interface CompareContext {
  cards: ReconcileCard[];
  defaultCard: ReconcileCard | null;
  bankMethodId: string | null;
  checkpointDate: Date;
  now: Date;
}

interface SideResult {
  matchedCount: number;
  dateShifted: ReconcilePair[];
  suggestions: ReconcilePair[];
  missing: ReconcileMissingRow[];
  unmatchedLyra: LyraRow[];
}

const DAY_MS = 24 * 60 * 60 * 1000;
const BILL_WINDOW_DAYS = 3;
/ישראכרט|כאל|מקס|max|לאומי ?קארד|ויזה|visa|אמריקן|אמקס|amex|דיינרס|diners|כרטיס ?אשראי|כרטיסי ?אשראי/i;

export const toDay = (date: Date) => dayjs.utc(date).format('YYYY-MM-DD');

export const chargeDateOf = (date: string, billingDay: number | null | undefined) =>
  typeof billingDay === 'number' ? getCardChargeDate(new Date(date), billingDay) : new Date(date);

export const chargeStateOf = (
  chargeDate: Date,
  { checkpointDate, now }: Pick<CompareContext, 'checkpointDate' | 'now'>
): ReconcileChargeState => {
  if (chargeDate <= checkpointDate) {
    return 'beforeCheckpoint';
  }

  return chargeDate <= now ? 'charged' : 'upcoming';
};

export const toMissingRows = (
  rows: ReconcileFileRow[],
  source: ReconcileFileKind,
  context: CompareContext
): ReconcileMissingRow[] =>
  rows.map((row, index) => {
    const card = source === 'card' ? cardFor(row, context) : null;
    const date = row.statementDate ?? row.date;
    const chargeDate = card ? chargeDateOf(date, card.billingDay) : new Date(date);

    return {
      id: `${source}:${index}`,
      source,
      date,
      originalDate: row.date,
      name: row.name,
      amount: fromCents(toCents(row.amount)),
      paymentMethodId: card ? card.id : context.bankMethodId,
      chargeDate: toDay(chargeDate),
      chargeState: chargeStateOf(chargeDate, context),
      isInstallment: !!row.statementDate,
      isPending: !!row.isPending,
    };
  });

const cardFor = (row: ReconcileFileRow, context: CompareContext) =>
  context.cards.find(c => !!row.card && c.lastFourDigits === row.card) ?? context.defaultCard;

export const toExtraRow = (
  row: LyraRow,
  source: ReconcileFileKind,
  context: CompareContext
): ReconcileExtraRow => ({
  id: row.id,
  source,
  date: row.date,
  name: row.name,
  amount: fromCents(row.cents),
  chargeState: chargeStateOf(new Date(row.chargeDate), context),
});

export const compareSide = (
  fileRows: ReconcileMissingRow[],
  lyraRows: LyraRow[],
  source: ReconcileFileKind,
  context: CompareContext
): SideResult => {
  const files: MatchFile[] = fileRows.map((row, index) => ({
    index,
    date: row.isInstallment ? row.chargeDate : row.date,
    cents: toCents(row.amount),
    name: row.name,
    isInstallment: row.isInstallment,
  }));
  const { links, unmatchedFiles, unmatchedLyra } = matchRows(files, lyraRows);
  const byId = new Map(lyraRows.map(row => [row.id, row]));
  const toPair = (link: MatchLink): ReconcilePair => {
    const pairFiles = link.fileIndices.map(index => fileRows[index]);
    const pairLyra = link.lyraIds.map(id => byId.get(id)!);

    return {
      id: `${source}:${link.fileIndices.join('+')}`,
      kind: link.kind === 'exact' ? 'dateShift' : link.kind,
      files: pairFiles,
      lyra: pairLyra.map(row => toExtraRow(row, source, context)),
      amountDiff: fromCents(
        sumCents(pairFiles.map(f => f.amount)) - pairLyra.reduce((sum, row) => sum + row.cents, 0)
      ),
      dayDiff: Math.max(
        ...pairFiles.flatMap(f => pairLyra.map(row => daysBetween(f.date, row.date)))
      ),
      isWrongMethod: source === 'card' && pairLyra.some(row => !row.isCard),
    };
  };
  const pairs = links.map(link => ({ link, pair: toPair(link) }));
  const isSilent = ({ link, pair }: (typeof pairs)[number]) =>
    link.kind === 'exact' && !pair.isWrongMethod;

  return {
    matchedCount: pairs.filter(isSilent).length,
    dateShifted: pairs
      .filter(p => !isSilent(p) && (p.link.kind === 'exact' || p.link.kind === 'dateShift'))
      .map(p => p.pair),
    suggestions: pairs
      .filter(p => p.link.kind !== 'exact' && p.link.kind !== 'dateShift')
      .map(p => p.pair),
    missing: unmatchedFiles.map(index => fileRows[index]),
    unmatchedLyra: unmatchedLyra.map(id => byId.get(id)!),
  };
};

// A bank line pays a card bill when it equals a billing day's card total. Names never decide it.
export const splitCardBills = (
  bankRows: ReconcileMissingRow[],
  cardRows: ReconcileMissingRow[],
  lyraCardRows: LyraRow[]
) => {
  const billTotals = [
    ...totalsByDay(cardRows.map(row => ({ day: row.chargeDate, cents: toCents(row.amount) }))),
    ...totalsByDay(lyraCardRows.map(row => ({ day: row.chargeDate, cents: row.cents }))),
  ];
  const isCardBill = (row: ReconcileMissingRow) =>
    row.amount > 0 &&
    billTotals.some(
      total =>
        total.cents === toCents(row.amount) && daysBetween(total.day, row.date) <= BILL_WINDOW_DAYS
    );

  return {
    cardBills: bankRows.filter(isCardBill),
    bankRows: bankRows.filter(row => !isCardBill(row)),
  };
};

const totalsByDay = (items: { day: string; cents: number }[]) => {
  const totals = new Map<string, number>();

  items.forEach(({ day, cents }) => totals.set(day, (totals.get(day) ?? 0) + cents));

  return [...totals].map(([day, cents]) => ({ day, cents }));
};

// A file downloaded before the billing day still holds the open cycle, which can change.
export const isStatementFinal = (cardRows: ReconcileMissingRow[], context: CompareContext) =>
  cardRows.every(row => {
    if (row.isPending) {
      return false;
    }

    const card = context.cards.find(c => c.id === row.paymentMethodId);

    if (row.isInstallment || typeof card?.billingDay !== 'number') {
      return true;
    }

    return row.date <= toDay(lastBillingDay(card.billingDay, context.now));
  });

const lastBillingDay = (billingDay: number, now: Date) => {
  const today = dayjs.utc(now);
  const thisMonth = today.date(Math.min(billingDay, today.daysInMonth()));

  if (!thisMonth.isAfter(today, 'day')) {
    return thisMonth.toDate();
  }

  const lastMonth = today.subtract(1, 'month');

  return lastMonth.date(Math.min(billingDay, lastMonth.daysInMonth())).toDate();
};

export const purchaseRange = (rows: ReconcileMissingRow[]) => {
  const days = rows
    .filter(row => !row.isInstallment)
    .map(row => row.date)
    .sort();

  return days.length ? { from: days[0], to: days[days.length - 1] } : null;
};

export const cardTotalsFor = (
  cardRows: ReconcileMissingRow[],
  lyraCardRows: LyraRow[]
): ReconcileCardTotals | null => {
  const range = purchaseRange(cardRows);

  if (!range) {
    return null;
  }

  const inRange = lyraCardRows.filter(row => row.date >= range.from && row.date <= range.to);

  return {
    ...range,
    file: fromCents(sumCents(cardRows.map(row => row.amount))),
    lyra: fromCents(inRange.reduce((sum, row) => sum + row.cents, 0)),
  };
};

export const isCoverageIncomplete = (rows: ReconcileMissingRow[], now: Date) => {
  const range = purchaseRange(rows);

  if (!range) {
    return true;
  }

  const startsLate = now.getTime() - Date.parse(range.from) < 20 * DAY_MS;
  const endsEarly = now.getTime() - Date.parse(range.to) > 10 * DAY_MS;

  return startsLate || endsEarly;
};

const sumCents = (amounts: number[]) => amounts.reduce((sum, amount) => sum + toCents(amount), 0);

const daysBetween = (a: string, b: string) =>
  Math.round(Math.abs(Date.parse(a) - Date.parse(b)) / DAY_MS);
