import { Column } from '@oreydelman/myui/layout';
import { UndoSnackbar } from '@oreydelman/myui/ui';
import { ChangeEvent, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import CreateTransactionDialog from '@/components/features/transactions/CreateTransactionDialog';
import { useGhosts } from '@/hooks/entities/useGoals';
import { formatGoalAmount } from '@/pages/Goals/utils/goalFormatters';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import TransactionsError from '@/pages/Transactions/TransactionsPreview/TransactionsError';
import TransactionTableBody from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionsTableBody/TransactionTableBody';
import TransactionsTableLayout from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionsTableLayout';
import TransactionsTableSkeleton from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionsTableSkeleton';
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
  const { contribute, undo, dismiss, pending, defaultAccountId, defaultPaymentMethodId } =
    useGhostQuickContribute();

  const dayGroups = useTransactionDayGroups(transactions);
  const columns = useTransactionListColumns();

  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage + 1);

  const handleChangeRowsPerPage = (event: ChangeEvent<HTMLInputElement>) => {
    setPageSize(parseInt(event.target.value, 10));
  };

  const openGhostDialog = (ghost: GhostContributionDto) => setDialogGhost(ghost);
  const closeGhostDialog = () => setDialogGhost(null);

  if (isLoading) {
    return <TransactionsTableSkeleton columns={columns} pageSize={pageSize} />;
  }

  if (error) {
    return <TransactionsError refetch={refetch} />;
  }

  return (
    <Column spacing={2} flex={1} minHeight={0}>
      <TransactionsTableLayout
        hasMultipleAccounts={columns.hasMultipleAccounts}
        isFillingHeight={dayGroups.length === 0 && ghosts.every(ghost => ghost.satisfied)}
        pagination={{
          count: pagination?.total ?? 0,
          page: page - 1,
          onPageChange: handleChangePage,
          rowsPerPage: pageSize,
          onRowsPerPageChange: handleChangeRowsPerPage,
          labelDisplayedRows: ({ from, to, count }) =>
            t('table.displayedRows', { from, to, count }),
        }}
      >
        <TransactionTableBody
          dayGroups={dayGroups}
          columns={columns}
          ghosts={ghosts}
          onLogContribution={contribute}
          onOpenGhostDialog={openGhostDialog}
        />
      </TransactionsTableLayout>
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
