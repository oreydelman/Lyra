import { toCents } from '@lyra/shared';
import { Types } from 'mongoose';

import { ITransaction } from '../models/Transaction';
import { fingerprintForImportRow } from '../utils/importFingerprint';

interface FileTransactionRow {
  date: string;
  name: string;
  amount: number;
  categoryId?: string;
  paymentMethodId?: string;
}

interface FileTransactionContext {
  userId: string;
  workspaceId: string | Types.ObjectId;
  accountId: string;
  importBatchId: Types.ObjectId;
  fingerprintDate?: string;
}

export const buildFileTransaction = (
  row: FileTransactionRow,
  { userId, workspaceId, accountId, importBatchId, fingerprintDate }: FileTransactionContext
): Omit<ITransaction, '_id'> => ({
  name: row.name.slice(0, 50) || '',
  type: row.amount < 0 ? 'Income' : 'Expense',
  amount: toCents(Math.abs(row.amount)),
  date: new Date(row.date),
  account: new Types.ObjectId(accountId),
  ...(row.paymentMethodId && { paymentMethod: new Types.ObjectId(row.paymentMethodId) }),
  ...(row.categoryId && { category: new Types.ObjectId(row.categoryId) }),
  userId: new Types.ObjectId(userId),
  workspaceId: new Types.ObjectId(workspaceId),
  importBatchId,
  importFingerprint: fingerprintForImportRow(userId, accountId, {
    date: fingerprintDate ?? row.date,
    amount: row.amount,
  }),
  source: 'csv',
});
