import { Column } from '@oreydelman/myui/layout';

import DayHeaderContent from '@/pages/Transactions/TransactionsPreview/DayHeaderContent';
import { getDayCardStyle } from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/styles';
import TransactionCard from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/TransactionCard';
import { TransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';
import { TransactionDayGroup } from '@/utils/entities/transactionDays';

interface TransactionDayCardProps {
  group: TransactionDayGroup;
  columns: TransactionListColumns;
}

const TransactionDayCard = ({ group, columns }: TransactionDayCardProps) => (
  <Column sx={{ flexShrink: 0 }}>
    <Column sx={{ px: 1, pt: 1.5, pb: 0.75 }}>
      <DayHeaderContent group={group} isTotalHiddenForSingleTransaction />
    </Column>
    <Column sx={getDayCardStyle()}>
      {group.transactions.map(tx => (
        <TransactionCard key={tx._id} transaction={tx} columns={columns} />
      ))}
    </Column>
  </Column>
);

export default TransactionDayCard;
