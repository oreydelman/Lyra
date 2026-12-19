import { Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import AwaitingApprovalChip from '@/components/features/bills/AwaitingApprovalChip';
import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import SwipeableCard from '@/components/shared/ui/SwipeableCard';
import RecurrenceBadge from '@/pages/Transactions/components/RecurrenceBadge';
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
        <TransactionCategoryIcon Icon={row.Icon} color={row.iconColor} />
        <Column flex={1} minWidth={0}>
          <Row alignItems="center" spacing={1} minWidth={0}>
            <Typography variant="body2" fontWeight={600} noWrap>
              {row.title}
            </Typography>
            <RecurrenceBadge transaction={transaction} />
            {transaction.isAwaitingApproval && <AwaitingApprovalChip transaction={transaction} />}
            {transaction.note && <TransactionNoteIcon note={transaction.note} />}
            {!!transaction.attachments?.length && (
              <TransactionAttachmentIcon
                transactionId={transaction.originalId ?? transaction._id}
                attachments={transaction.attachments}
              />
            )}
          </Row>
          <TransactionSecondaryLine row={row} columns={columns} />
        </Column>
        <CurrencyText
          variant="body1"
          fontWeight={700}
          value={transaction.amount}
          color={row.amountColor}
          sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
        />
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
