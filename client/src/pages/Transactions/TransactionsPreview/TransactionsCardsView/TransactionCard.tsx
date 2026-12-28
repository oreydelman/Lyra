import { Paper } from '@mui/material';
import { SwipeToDelete } from '@oreydelman/myui/motion';
import { RowEntrance } from '@oreydelman/myui/ui';

import BalancingEntryChip from '@/components/features/reconcile/BalancingEntryChip';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import RecurrenceBadge from '@/pages/Transactions/components/RecurrenceBadge';
import { TRANSACTION_ROW } from '@/pages/Transactions/TransactionsPreview/styles';
import TransactionAttachmentIcon from '@/pages/Transactions/TransactionsPreview/TransactionAttachmentIcon';
import TransactionCategoryIcon from '@/pages/Transactions/TransactionsPreview/TransactionCategoryIcon';
import TransactionNoteIcon from '@/pages/Transactions/TransactionsPreview/TransactionNoteIcon';
import { getCardStyle } from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/styles';
import TransactionSecondaryLine from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/TransactionSecondaryLine';
import { TransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';
import { useTransactionRow } from '@/pages/Transactions/useTransactionRow';
import { ExpandedTransactionDto } from '@/types/Transaction';
import { isToday } from '@/utils/date';
import { isJustAdded } from '@/utils/entities/justAddedTransactions';
import { getTransactionDisplayDate } from '@/utils/entities/transaction';

interface TransactionCardProps {
  transaction: ExpandedTransactionDto;
  columns: TransactionListColumns;
}

const TransactionCard = ({ transaction, columns }: TransactionCardProps) => {
  const row = useTransactionRow(transaction);
  const isTodayTransaction = isToday(getTransactionDisplayDate(transaction));
  const opensConfirmation = !!transaction.templateId || !!transaction.attachments?.length;

  return (
    <RowEntrance className="transaction-card" isNew={isJustAdded(transaction)}>
      <SwipeToDelete onDelete={row.deleteTransaction} opensConfirmation={opensConfirmation}>
        <Paper onClick={row.editTransaction} sx={getCardStyle(row.needsReview, isTodayTransaction)}>
          <ListRowLayout
            {...TRANSACTION_ROW}
            flex={1}
            minWidth={0}
            icon={<TransactionCategoryIcon Icon={row.Icon} color={row.iconColor} />}
            title={row.title}
            badge={
              <>
                <RecurrenceBadge transaction={transaction} />
                {transaction.isBalancingEntry && <BalancingEntryChip />}
                {transaction.note && <TransactionNoteIcon note={transaction.note} />}
                {!!transaction.attachments?.length && (
                  <TransactionAttachmentIcon
                    transactionId={transaction.originalId ?? transaction._id}
                    attachments={transaction.attachments}
                  />
                )}
              </>
            }
            value={
              <CurrencyText variant="inherit" value={transaction.amount} color={row.amountColor} />
            }
          >
            <TransactionSecondaryLine row={row} columns={columns} />
          </ListRowLayout>
        </Paper>
      </SwipeToDelete>
    </RowEntrance>
  );
};

export default TransactionCard;
