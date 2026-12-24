import { ReconcileExtraRow, ReconcileMissingRow, ReconcilePair, toCents } from '@lyra/shared';

export type GapLevel = 'match' | 'almost' | 'gap';
export type ExtraChoice = 'keep' | 'move' | 'delete';
export type PairAnswer = 'yes' | 'no';

// Under one shekel is noise; up to five is usually rounding, worth one tap instead of a search.
const MATCH_BELOW_CENTS = 1_00;
const ALMOST_UP_TO_CENTS = 5_00;
// A gap this big rarely comes from one forgotten purchase.
const LARGE_GAP_SHARE = 0.1;
const LARGE_GAP_CENTS = 2_000_00;

export const gapLevelOf = (differenceCents: number): GapLevel => {
  const size = Math.abs(differenceCents);

  if (size < MATCH_BELOW_CENTS) {
    return 'match';
  }

  return size <= ALMOST_UP_TO_CENTS ? 'almost' : 'gap';
};

export const isLargeGap = (differenceCents: number, bankCents: number) =>
  Math.abs(differenceCents) > LARGE_GAP_CENTS ||
  Math.abs(differenceCents) > Math.abs(bankCents) * LARGE_GAP_SHARE;

export const groupMissingRows = (rows: ReconcileMissingRow[]) => {
  const regular = rows.filter(row => !row.isInstallment);

  return {
    charged: regular.filter(row => row.chargeState === 'charged' && !row.isPending),
    upcoming: regular.filter(
      row => row.chargeState === 'upcoming' || (row.isPending && row.chargeState === 'charged')
    ),
    installments: rows.filter(row => row.isInstallment),
  };
};

export const isSelectedByDefault = (row: ReconcileMissingRow) =>
  !row.isInstallment && !row.isPending;

export const canUpdateLyra = (pair: ReconcilePair) =>
  pair.files.length === 1 && pair.lyra.length === 1 && (pair.amountDiff !== 0 || pair.dayDiff > 0);

interface ExplainedInput {
  selectedRows: ReconcileMissingRow[];
  extra: ReconcileExtraRow[];
  extraChoices: Map<string, ExtraChoice>;
  updatedPairs: ReconcilePair[];
}

// How much of "Lyra minus bank" the chosen changes would close, counting only money that moved.
export const explainedCentsOf = ({
  selectedRows,
  extra,
  extraChoices,
  updatedPairs,
}: ExplainedInput) => {
  const added = selectedRows
    .filter(row => row.chargeState === 'charged' && !row.isPending)
    .reduce((sum, row) => sum + toCents(row.amount), 0);
  const removed = extra.reduce((sum, row) => {
    const choice = extraChoices.get(row.id);

    if (choice === 'delete' && row.chargeState === 'charged') {
      return sum - toCents(row.amount);
    }

    // On the bank account the purchase leaves today instead of on the next billing day.
    if (choice === 'move' && row.chargeState === 'upcoming') {
      return sum + toCents(row.amount);
    }

    return sum;
  }, 0);
  const corrected = updatedPairs
    .filter(pair => pair.lyra[0]?.chargeState === 'charged')
    .reduce((sum, pair) => sum + toCents(pair.amountDiff), 0);

  return added + removed + corrected;
};
