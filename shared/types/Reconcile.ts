// Amounts are signed like a card statement: positive is a charge, negative is a refund.
export interface ReconcileFileRow {
  date: string;
  name: string;
  amount: number;
  card: string | null;
  // Set only for installment rows: the day of the statement this monthly charge appeared on.
  statementDate?: string;
}

export type ReconcileChargeState = 'charged' | 'upcoming' | 'beforeCheckpoint';

export interface ReconcileMissingRow {
  id: string;
  date: string;
  originalDate: string;
  name: string;
  amount: number;
  paymentMethodId: string;
  chargeDate: string;
  chargeState: ReconcileChargeState;
  isInstallment: boolean;
}

export interface ReconcileExtraRow {
  id: string;
  date: string;
  name: string;
  amount: number;
}

export interface ReconcileComparison {
  lyraBalance: number;
  cardId: string;
  missing: ReconcileMissingRow[];
  extra: ReconcileExtraRow[];
  isCoverageIncomplete: boolean;
}

export interface ReconcileStatus {
  balance: number;
  lastVerifiedAt: string | null;
}

export interface ReconcileParsedFile {
  rows: ReconcileFileRow[];
  problem?: 'bankStatement' | 'noRows';
}

export interface ReconcileAddResult {
  added: number;
  balance: number;
}

export const RECONCILE_STEPS = [
  'started',
  'answered_yes',
  'answered_no',
  'files_uploaded',
  'rows_added',
  'finished',
] as const;

export type ReconcileStep = (typeof RECONCILE_STEPS)[number];
