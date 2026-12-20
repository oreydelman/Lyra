import { ReconcileMissingRow, toCents } from '@lyra/shared';

// Small enough that chasing it isn't worth it, such as a bank fee.
const CLOSE_ENOUGH_CENTS = 50_00;

export const isCloseEnough = (differenceCents: number) =>
  differenceCents !== 0 && Math.abs(differenceCents) <= CLOSE_ENOUGH_CENTS;

export const groupMissingRows = (rows: ReconcileMissingRow[]) => {
  const regular = rows.filter(row => !row.isInstallment);

  return {
    charged: regular.filter(row => row.chargeState === 'charged'),
    upcoming: regular.filter(row => row.chargeState === 'upcoming'),
    beforeCheckpoint: regular.filter(row => row.chargeState === 'beforeCheckpoint'),
    installments: rows.filter(row => row.isInstallment),
  };
};

export const isSelectedByDefault = (row: ReconcileMissingRow) =>
  !row.isInstallment && row.chargeState !== 'beforeCheckpoint';

// Only charges the bank already took can explain today's difference.
export const sumChargedCents = (rows: ReconcileMissingRow[]) =>
  rows
    .filter(row => row.chargeState === 'charged')
    .reduce((total, row) => total + toCents(row.amount), 0);
