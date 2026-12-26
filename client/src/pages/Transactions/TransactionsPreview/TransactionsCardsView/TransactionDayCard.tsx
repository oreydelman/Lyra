import { Column } from '@oreydelman/myui/layout';

import DayHeaderContent from '@/pages/Transactions/TransactionsPreview/DayHeaderContent';
import ApprovalFolderTab from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/ApprovalFolderTab';
import {
  getApprovalGroupStyle,
  getDayCardStyle,
  getDayHeaderStyle,
} from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/styles';
import TransactionCard from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/TransactionCard';
import { TransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';
import { ExpandedTransactionDto } from '@/types/Transaction';
import { TransactionDayGroup } from '@/utils/entities/transactionDays';

interface TransactionDayCardProps {
  group: TransactionDayGroup;
  columns: TransactionListColumns;
}

const TransactionDayCard = ({ group, columns }: TransactionDayCardProps) => {
  const awaitingApproval = group.transactions.filter(tx => tx.isAwaitingApproval);
  const others = group.transactions.filter(tx => !tx.isAwaitingApproval);

  const renderCards = (transactions: ExpandedTransactionDto[]) =>
    transactions.map(tx => <TransactionCard key={tx._id} transaction={tx} columns={columns} />);

  return (
    <Column sx={{ flexShrink: 0 }}>
      <Column sx={getDayHeaderStyle()}>
        <DayHeaderContent group={group} isTotalHiddenForSingleTransaction />
      </Column>
      {awaitingApproval.length > 0 && (
        <Column>
          <ApprovalFolderTab nextToApprove={awaitingApproval[0]} />
          <Column sx={getApprovalGroupStyle()}>{renderCards(awaitingApproval)}</Column>
        </Column>
      )}
      {others.length > 0 && (
        <Column sx={getDayCardStyle(awaitingApproval.length > 0)}>{renderCards(others)}</Column>
      )}
    </Column>
  );
};

export default TransactionDayCard;
