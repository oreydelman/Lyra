import {
  fromCents,
  ReconcileChargeState,
  ReconcileFileRow,
  ReconcileMissingRow,
  toCents,
} from '@lyra/shared';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { getCardChargeDate } from '../../utils/transaction';
import { MatchCandidate, matchRows } from './matchRows';

dayjs.extend(utc);

export interface ReconcileCard {
  id: string;
  billingDay: number | null;
  lastFourDigits?: string;
}

interface CompareContext {
  cards: ReconcileCard[];
  defaultCard: ReconcileCard;
  checkpointDate: Date;
  now: Date;
}

const toDay = (date: Date) => dayjs.utc(date).format('YYYY-MM-DD');

const chargeDateOf = (date: string, { billingDay }: ReconcileCard) => {
  const purchaseDate = new Date(date);

  return billingDay === null ? purchaseDate : getCardChargeDate(purchaseDate, billingDay);
};

const chargeStateOf = (
  chargeDate: Date,
  { checkpointDate, now }: CompareContext
): ReconcileChargeState => {
  if (chargeDate <= checkpointDate) {
    return 'beforeCheckpoint';
  }

  return chargeDate <= now ? 'charged' : 'upcoming';
};

const toPlacedRow = (row: ReconcileFileRow, context: CompareContext) => {
  const card =
    context.cards.find(c => !!row.card && c.lastFourDigits === row.card) ?? context.defaultCard;
  const date = row.statementDate ?? row.date;
  const chargeDate = chargeDateOf(date, card);

  return { row, card, date, chargeDate };
};

export const findMissingRows = (
  fileRows: ReconcileFileRow[],
  candidates: MatchCandidate[],
  context: CompareContext
) => {
  const placed = fileRows.map(row => toPlacedRow(row, context));
  const { matchedIndices, usedIds } = matchRows(
    placed.map(({ row, chargeDate }) => ({
      date: row.date,
      cents: toCents(row.amount),
      ...(row.statementDate && { chargeDate: toDay(chargeDate) }),
    })),
    candidates
  );

  const missing: ReconcileMissingRow[] = placed
    .map(({ row, card, date, chargeDate }, index) => ({
      id: String(index),
      date,
      originalDate: row.date,
      name: row.name,
      amount: fromCents(toCents(row.amount)),
      paymentMethodId: card.id,
      chargeDate: toDay(chargeDate),
      chargeState: chargeStateOf(chargeDate, context),
      isInstallment: !!row.statementDate,
    }))
    .filter((_, index) => !matchedIndices.has(index));

  return { missing, usedIds };
};

const DAY_MS = 24 * 60 * 60 * 1000;

export const isCoverageIncomplete = (rows: ReconcileFileRow[], now: Date) => {
  const dates = rows
    .filter(row => !row.statementDate)
    .map(row => Date.parse(row.date))
    .sort((a, b) => a - b);

  if (dates.length === 0) {
    return true;
  }

  const startsLate = now.getTime() - dates[0] < 20 * DAY_MS;
  const endsEarly = now.getTime() - dates[dates.length - 1] > 10 * DAY_MS;

  return startsLate || endsEarly;
};
