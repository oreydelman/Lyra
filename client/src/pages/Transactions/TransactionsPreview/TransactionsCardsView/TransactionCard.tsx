import { Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import BalancingEntryChip from '@/components/features/reconcile/BalancingEntryChip';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import SwipeableCard from '@/components/shared/ui/SwipeableCard';
import RecurrenceBadge from '@/pages/Transactions/components/RecurrenceBadge';
import { TRANSACTION_ROW } from '@/pages/Transactions/TransactionsPreview/styles';
import TransactionAttachmentIcon from '@/pages/Transactions/TransactionsPreview/TransactionAttachmentIcon';
import TransactionCategoryIcon from '@/pages/Transactions/TransactionsPreview/TransactionCategoryIcon';
import TransactionNoteIcon from '@/pages/Transactions/TransactionsPreview/TransactionNoteIcon';
import {
  CARD_HEIGHT,
  getCardStyle,
} from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/styles';
import TransactionSecondaryLine from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/TransactionSecondaryLine';
import { TransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';
import { useTransactionRow } from '@/pages/Transactions/useTransactionRow';
import { ExpandedTransactionDto } from '@/types/Transaction';
import { isToday } from '@/utils/date';
import { getTransactionDisplayDate } from '@/utils/entities/transaction';

interface TransactionCardProps {
  transaction: ExpandedTransactionDto;
  columns: TransactionListColumns;
}

const TransactionCard = ({ transaction, columns }: TransactionCardProps) => {
  const { t } = useTranslation('transactions');
  const row = useTransactionRow(transaction);
  const isTodayTransaction = isToday(getTransactionDisplayDate(transaction));

  return (
    <SwipeableCard onDelete={row.deleteTransaction} minHeight={CARD_HEIGHT}>
      <Paper
        onClick={row.clickRow}
        sx={getCardStyle(row.needsReview, isTodayTransaction, row.isPendingDelete)}
      >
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
        {row.canUndoDelete && (
          <Typography className="undo-label" variant="body2" fontWeight={600} color="primary">
            {t('common:buttons.undo')}
          </Typography>
        )}
      </Paper>
    </SwipeableCard>
  );
};

export default TransactionCard;
