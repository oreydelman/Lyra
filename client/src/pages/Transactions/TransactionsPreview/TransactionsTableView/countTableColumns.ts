import { TransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';

const ALWAYS_VISIBLE_COLUMNS = 5;

export const countTableColumns = ({ hasMultipleAccounts }: TransactionListColumns) =>
  ALWAYS_VISIBLE_COLUMNS + Number(hasMultipleAccounts);
