// Amounts are signed like a statement: positive is money out, negative is money in.
export interface ReconcileFileRow {
  date: string;
  name: string;
  amount: number;
  card: string | null;
  // Set only for installment rows: the day of the statement this monthly charge appeared on.
  statementDate?: string;
  // The issuer marked the line as not yet posted, so it may still change or disappear.
  isPending?: boolean;
}

export type ReconcileFileKind = 'card' | 'bank';

export type ReconcileChargeState = 'charged' | 'upcoming' | 'beforeCheckpoint';

export interface ReconcileMissingRow {
  id: string;
  source: ReconcileFileKind;
  date: string;
  originalDate: string;
  name: string;
  amount: number;
  paymentMethodId: string | null;
  chargeDate: string;
  chargeState: ReconcileChargeState;
  isInstallment: boolean;
  isPending: boolean;
}

export interface ReconcileExtraRow {
  id: string;
  source: ReconcileFileKind;
  date: string;
  name: string;
  amount: number;
  chargeState: ReconcileChargeState;
}

export type ReconcilePairKind =
  | 'dateShift'
  | 'closeAmount'
  | 'nearby'
  | 'maybe'
  | 'combine'
  | 'wrongAmount';

// A possible link between file lines and Lyra rows. Lyra changes nothing until the user agrees.
export interface ReconcilePair {
  id: string;
  kind: ReconcilePairKind;
  files: ReconcileMissingRow[];
  lyra: ReconcileExtraRow[];
  amountDiff: number;
  dayDiff: number;
  isWrongMethod: boolean;
}

export interface ReconcileCardTotals {
  from: string;
  to: string;
  file: number;
  lyra: number;
}

export interface ReconcileComparison {
  lyraBalance: number;
  cardId: string | null;
  bankMethodId: string | null;
  matchedCount: number;
  dateShifted: ReconcilePair[];
  suggestions: ReconcilePair[];
  missing: ReconcileMissingRow[];
  extra: ReconcileExtraRow[];
  // Bank lines that pay a card bill. The card file already holds what they paid for.
  cardBills: ReconcileMissingRow[];
  cardTotals: ReconcileCardTotals | null;
  isCoverageIncomplete: boolean;
  isFinal: boolean;
  hasTodayRows: boolean;
  // File lines charged on or before the balance anchor: the balance was confirmed then, so they are left out.
  skippedCount: number;
  checkpointDate: string | null;
}

export interface ReconcileStatus {
  balance: number;
  lastVerifiedAt: string | null;
  checkpointDate: string | null;
}

export interface ReconcileParsedFile {
  rows: ReconcileFileRow[];
  kind: ReconcileFileKind | null;
  problem?: 'noRows';
}

export interface ReconcileApplyResult {
  added: number;
  changed: number;
  balance: number;
}

export const RECONCILE_STEPS = [
  'started',
  'answered_yes',
  'answered_no',
  'files_uploaded',
  'bank_file_uploaded',
  'rows_added',
  'balancing_added',
  'finished',
] as const;

export type ReconcileStep = (typeof RECONCILE_STEPS)[number];
