import { Typography, useTheme } from '@mui/material';

import AwaitingApprovalChip from '@/components/features/bills/AwaitingApprovalChip';
import CategoryPill from '@/components/features/categories/CategoryPill';
import BalancingEntryChip from '@/components/features/reconcile/BalancingEntryChip';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import RecurrenceBadge from '@/pages/Transactions/components/RecurrenceBadge';
import { TRANSACTION_ROW } from '@/pages/Transactions/TransactionsPreview/styles';
import TransactionAttachmentIcon from '@/pages/Transactions/TransactionsPreview/TransactionAttachmentIcon';
import TransactionCategoryIcon from '@/pages/Transactions/TransactionsPreview/TransactionCategoryIcon';
import {
  CATEGORY_CELL_PILL,
  getRowStyle,
} from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/styles';
import TransactionRowLayout, {
  ROW_AMOUNT_TEXT,
} from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionRowLayout';
import TransactionNoteText from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionsTableBody/TransactionNoteText';
import TransactionRowActions from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionsTableBody/TransactionRowActions';
import TransferRoute from '@/pages/Transactions/TransactionsPreview/TransferRoute';
import { TransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';
import { useTransactionRow } from '@/pages/Transactions/useTransactionRow';
import { ExpandedTransactionDto } from '@/types/Transaction';
import { isToday } from '@/utils/date';
import { getTransactionDisplayDate } from '@/utils/entities/transaction';

interface TransactionTableRowProps {
  transaction: ExpandedTransactionDto;
  columns: TransactionListColumns;
}

const TransactionTableRow = ({ transaction, columns }: TransactionTableRowProps) => {
  const theme = useTheme();
  const row = useTransactionRow(transaction);
  const { hasMultipleAccounts, hasMultiplePaymentMethods } = columns;
  const isTodayTransaction = isToday(getTransactionDisplayDate(transaction));

  return (
    <TransactionRowLayout
      onClick={row.clickRow}
      sx={getRowStyle(row.needsReview, isTodayTransaction, row.isPendingDelete)}
      details={
        <ListRowLayout
          {...TRANSACTION_ROW}
          titleProps={{ ...TRANSACTION_ROW.titleProps, title: row.title }}
          icon={<TransactionCategoryIcon Icon={row.Icon} color={row.iconColor} />}
          title={row.title}
          badge={
            <>
              <RecurrenceBadge transaction={transaction} />
              {transaction.isBalancingEntry && <BalancingEntryChip />}
              {!!transaction.attachments?.length && (
                <TransactionAttachmentIcon
                  transactionId={transaction.originalId ?? transaction._id}
                  attachments={transaction.attachments}
                />
              )}
            </>
          }
        >
          {row.isTransfer && !hasMultipleAccounts && (
            <TransferRoute from={row.fromAccountName} to={row.toAccountName} />
          )}
          {hasMultiplePaymentMethods && row.paymentMethodName && (
            <Typography variant="caption" color="text.secondary" noWrap>
              {row.paymentMethodName}
            </Typography>
          )}
        </ListRowLayout>
      }
      amount={
        <CurrencyText
          {...ROW_AMOUNT_TEXT}
          value={transaction.amount}
          color={row.amountColor}
          sx={{ whiteSpace: 'nowrap' }}
        />
      }
      approval={
        transaction.isAwaitingApproval && <AwaitingApprovalChip transaction={transaction} />
      }
      category={
        <CategoryPill
          {...CATEGORY_CELL_PILL}
          name={row.categoryName}
          color={row.isTransfer ? theme.palette.info.main : transaction.category?.color}
          icon={transaction.category?.icon}
        />
      }
      hasAccountColumn={hasMultipleAccounts}
      account={
        row.isTransfer ? (
          <TransferRoute from={row.fromAccountName} to={row.toAccountName} />
        ) : (
          <Typography variant="body2" color="text.secondary" noWrap>
            {row.accountName}
          </Typography>
        )
      }
      note={transaction.note && <TransactionNoteText note={transaction.note} />}
      actions={
        <TransactionRowActions
          transaction={transaction}
          isPendingDelete={row.isPendingDelete}
          canUndoDelete={row.canUndoDelete}
          onEdit={row.editTransaction}
          onDelete={row.deleteTransaction}
          onUndoDelete={row.undoDelete}
        />
      }
    />
  );
};

export default TransactionTableRow;
