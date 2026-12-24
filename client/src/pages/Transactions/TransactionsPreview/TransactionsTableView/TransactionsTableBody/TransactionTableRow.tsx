import { TableCell, TableRow, Typography, useTheme } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import AwaitingApprovalChip from '@/components/features/bills/AwaitingApprovalChip';
import CategoryPill from '@/components/features/categories/CategoryPill';
import BalancingEntryChip from '@/components/features/reconcile/BalancingEntryChip';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import RecurrenceBadge from '@/pages/Transactions/components/RecurrenceBadge';
import TransactionAttachmentIcon from '@/pages/Transactions/TransactionsPreview/TransactionAttachmentIcon';
import TransactionCategoryIcon from '@/pages/Transactions/TransactionsPreview/TransactionCategoryIcon';
import { getRowStyle } from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/styles';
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
  const showRouteUnderName = row.isTransfer && !hasMultipleAccounts;
  const showPaymentMethod = hasMultiplePaymentMethods && !!row.paymentMethodName;

  return (
    <TableRow
      onClick={row.clickRow}
      sx={getRowStyle(row.needsReview, isTodayTransaction, row.isPendingDelete)}
    >
      <TableCell>
        <Row alignItems="center" spacing={1.5} minWidth={0}>
          <TransactionCategoryIcon Icon={row.Icon} color={row.iconColor} />
          <Column minWidth={0} alignItems="flex-start">
            <Row alignItems="center" spacing={1} minWidth={0} maxWidth="100%">
              <Typography variant="body2" fontWeight={600} noWrap title={row.title}>
                {row.title}
              </Typography>
              <RecurrenceBadge transaction={transaction} />
              {transaction.isBalancingEntry && <BalancingEntryChip />}
              {!!transaction.attachments?.length && (
                <TransactionAttachmentIcon
                  transactionId={transaction.originalId ?? transaction._id}
                  attachments={transaction.attachments}
                />
              )}
            </Row>
            {showRouteUnderName && (
              <TransferRoute from={row.fromAccountName} to={row.toAccountName} />
            )}
            {showPaymentMethod && (
              <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: '100%' }}>
                {row.paymentMethodName}
              </Typography>
            )}
          </Column>
        </Row>
      </TableCell>
      <TableCell>
        <Column alignItems="flex-start" spacing={0.5}>
          <CurrencyText
            variant="body1"
            fontWeight={700}
            value={transaction.amount}
            color={row.amountColor}
            sx={{ whiteSpace: 'nowrap' }}
          />
          {transaction.isAwaitingApproval && <AwaitingApprovalChip transaction={transaction} />}
        </Column>
      </TableCell>
      <TableCell>
        <CategoryPill
          name={row.categoryName}
          color={row.isTransfer ? theme.palette.info.main : transaction.category?.color}
          icon={transaction.category?.icon}
          size="small"
        />
      </TableCell>
      {hasMultipleAccounts && (
        <TableCell>
          {row.isTransfer ? (
            <TransferRoute from={row.fromAccountName} to={row.toAccountName} />
          ) : (
            <Typography variant="body2" color="text.secondary" noWrap>
              {row.accountName}
            </Typography>
          )}
        </TableCell>
      )}
      <TableCell>{transaction.note && <TransactionNoteText note={transaction.note} />}</TableCell>
      <TableCell>
        <TransactionRowActions
          transaction={transaction}
          isPendingDelete={row.isPendingDelete}
          canUndoDelete={row.canUndoDelete}
          onEdit={row.editTransaction}
          onDelete={row.deleteTransaction}
          onUndoDelete={row.undoDelete}
        />
      </TableCell>
    </TableRow>
  );
};

export default TransactionTableRow;
