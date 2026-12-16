import { Table, TableContainer, TablePagination } from '@mui/material';
import { UndoSnackbar } from '@oreydelman/myui/ui';
import { ChangeEvent, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import CreateTransactionDialog from '@/components/features/transactions/CreateTransactionDialog';
import Column from '@/components/shared/layout/containers/Column';
import { useGhosts } from '@/hooks/entities/useGoals';
import { formatGoalAmount } from '@/pages/Goals/utils/goalFormatters';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import TransactionsError from '@/pages/Transactions/TransactionsPreview/TransactionsError';
import { getTableStyle } from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/styles';
import TransactionTableBody from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionsTableBody/TransactionTableBody';
import TransactionsTableSkeleton from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionsTableSkeleton';
import TransactionTableHeaders from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionTableHeaders';
import { useGhostQuickContribute } from '@/pages/Transactions/TransactionsPreview/useGhostQuickContribute';
import { useTransactionDayGroups } from '@/pages/Transactions/useTransactionDayGroups';
import { useTransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';
import { useTransactionsPageQuery } from '@/pages/Transactions/useTransactionsPageQuery';
import type { GhostContributionDto } from '@/types/Goal';

const TransactionsTableView = () => {
  const { t } = useTranslation('transactions');
  const { t: tGoals } = useTranslation('goals');
  const { t: tCommon } = useTranslation('common');
  const [dialogGhost, setDialogGhost] = useState<GhostContributionDto | null>(null);
  const { selectedMonth, page, setPage, pageSize, setPageSize } = useTransactionPageData();
  const selectedYearMonth = useMemo(() => selectedMonth.format('YYYY-MM'), [selectedMonth]);

  const { transactions, pagination, isLoading, error, refetch } = useTransactionsPageQuery();

  const { ghosts } = useGhosts(selectedYearMonth);
  const {
    contribute,
    undo,
    dismiss,
    pending,
    defaultAccountId,
    defaultPaymentMethodId,
  } = useGhostQuickContribute();

  const dayGroups = useTransactionDayGroups(transactions);
  const columns = useTransactionListColumns();

  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage + 1);

  const handleChangeRowsPerPage = (event: ChangeEvent<HTMLInputElement>) => {
    setPageSize(parseInt(event.target.value, 10));
  };

  const openGhostDialog = (ghost: GhostContributionDto) => setDialogGhost(ghost);
  const closeGhostDialog = () => setDialogGhost(null);

  if (isLoading) {
    return <TransactionsTableSkeleton hasMultipleAccounts={columns.hasMultipleAccounts} />;
  }

  if (error) {
    return <TransactionsError refetch={refetch} />;
  }

  return (
    <Column spacing={2} flex={1} minHeight={0}>
      <Column flex={1} minHeight={0} sx={{ overflow: 'hidden' }}>
        <TableContainer sx={{ flex: 1, minHeight: 0 }}>
          <Table
            stickyHeader
            aria-label="transactions table"
            sx={getTableStyle(dayGroups.length === 0)}
          >
            <TransactionTableHeaders hasMultipleAccounts={columns.hasMultipleAccounts} />
            <TransactionTableBody
              dayGroups={dayGroups}
              columns={columns}
              ghosts={ghosts}
              onLogContribution={contribute}
              onOpenGhostDialog={openGhostDialog}
            />
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={pagination?.total ?? 0}
          page={page - 1}
          onPageChange={handleChangePage}
          rowsPerPage={pageSize}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[10, 20, 50]}
          labelRowsPerPage={t('table.rowsPerPage')}
          labelDisplayedRows={({ from, to, count }) =>
            t('table.displayedRows', { from, to, count })
          }
        />
      </Column>
      {dialogGhost && (
        <CreateTransactionDialog
          isOpen
          closeDialog={closeGhostDialog}
          initialValues={{
            type: 'Expense',
            category: dialogGhost.categoryId,
            amount: dialogGhost.remainingAmount,
            name: tGoals('ghosts.txName', { name: dialogGhost.goalName }),
            account: defaultAccountId,
            paymentMethod: defaultPaymentMethodId,
            date: new Date().toISOString().split('T')[0],
          }}
        />
      )}
      <UndoSnackbar
        open={!!pending}
        message={
          pending
            ? tGoals('ghosts.toast.contributed', {
                amount: formatGoalAmount(pending.amount),
                name: pending.goalName,
              })
            : ''
        }
        undoLabel={tCommon('buttons.undo')}
        onUndo={undo}
        onExpire={dismiss}
      />
    </Column>
  );
};

export default TransactionsTableView;
