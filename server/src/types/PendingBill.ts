import { BillType } from '@lyra/shared';

import { ITransactionAttachment } from '../models/Transaction';

export interface PendingBill {
  transactionId: string;
  name: string;
  billType: BillType | null;
  amount: number;
  date: Date;
  createdAt: Date;
  attachments: ITransactionAttachment[];
}
