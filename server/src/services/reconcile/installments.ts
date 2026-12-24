import { ReconcileFileRow } from '@lyra/shared';

import { ParsedRow } from '../../utils/fileParser';

// A statement covers about one month, so an older purchase date means a later monthly charge.
const STATEMENT_SPAN_DAYS = 40;
const DAY_MS = 24 * 60 * 60 * 1000;

export const markInstallments = (rows: ParsedRow[]): ReconcileFileRow[] => {
  const statementDate = rows
    .filter(row => !row.isInstallment)
    .map(row => row.date)
    .sort()
    .pop();
  const newestDate =
    statementDate ??
    rows
      .map(row => row.date)
      .sort()
      .pop();

  return rows.map(({ isInstallment, ...row }) => {
    const isOld =
      !!newestDate && Date.parse(newestDate) - Date.parse(row.date) > STATEMENT_SPAN_DAYS * DAY_MS;

    return isInstallment || isOld ? { ...row, statementDate: newestDate } : row;
  });
};
