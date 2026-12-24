import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { Box, CircularProgress, Pagination } from '@mui/material';
import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { UndoSnackbar } from '@oreydelman/myui/ui';
import { ChangeEvent, Fragment, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import EntityEmpty from '@/components/entities/EntityEmpty';
import CreateTransactionDialog from '@/components/features/transactions/CreateTransactionDialog';
import { useInViewTrigger } from '@/hooks/common/useInViewTrigger';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useCategories } from '@/hooks/entities/useCategories';
import { useGhosts } from '@/hooks/entities/useGoals';
import { formatGoalAmount } from '@/pages/Goals/utils/goalFormatters';
import MobileTransactionsTotals from '@/pages/Transactions/components/MobileTransactionsTotals';
import MobileTransactionsTotalsSkeleton from '@/pages/Transactions/components/MobileTransactionsTotalsSkeleton';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import FilteredEmptyState from '@/pages/Transactions/TransactionsPreview/FilteredEmptyState';
import GhostTransactionCard from '@/pages/Transactions/TransactionsPreview/GhostTransactionCard';
import SwipeToDeleteHint from '@/pages/Transactions/TransactionsPreview/SwipeToDeleteHint';
import TransactionDayCard from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/TransactionDayCard';
import TransactionsCardsSkeleton from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/TransactionsCardsSkeleton';
import TransactionsError from '@/pages/Transactions/TransactionsPreview/TransactionsError';
import { useGhostQuickContribute } from '@/pages/Transactions/TransactionsPreview/useGhostQuickContribute';
import { useTransactionDayGroups } from '@/pages/Transactions/useTransactionDayGroups';
import { useTransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';
import { useTransactionsFeed } from '@/pages/Transactions/useTransactionsFeed';
import type { GhostContributionDto } from '@/types/Goal';
import { sumLoadedTransactions } from '@/utils/entities/transaction';

const FALLBACK_GOAL_COLOR = '#9ca3af';

const TransactionsCardsView = () => {
  const { t: tGoals } = useTranslation('goals');
  const { t: tCommon } = useTranslation('common');
  const [dialogGhost, setDialogGhost] = useState<GhostContributionDto | null>(null);
  const { selectedMonth, page, setPage, hasActiveFilters } = useTransactionPageData();
  const selectedYearMonth = useMemo(() => selectedMonth.format('YYYY-MM'), [selectedMonth]);

  const isSmallScreen = useIsSmallScreen();
  const {
    transactions,
    pagination,
    isLoading,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useTransactionsFeed();
  const loadMoreRef = useInViewTrigger(
    () => fetchNextPage?.(),
    isSmallScreen && !!hasNextPage && !isFetchingNextPage
  );
  const dayGroups = useTransactionDayGroups(transactions);
  const columns = useTransactionListColumns();

  const { ghosts } = useGhosts(selectedYearMonth);
  const { categories } = useCategories();
  const {
    contribute,
    undo,
    dismiss,
    pending,
    defaultAccountId,
    defaultPaymentMethodId,
  } = useGhostQuickContribute();

  const resolveGoalColor = (categoryId: string): string =>
    categories.find(c => c._id === categoryId)?.color ?? FALLBACK_GOAL_COLOR;

  const openGhostDialog = (ghost: GhostContributionDto) => setDialogGhost(ghost);
  const closeGhostDialog = () => setDialogGhost(null);

  const pendingGhosts = useMemo(() => ghosts.filter(ghost => !ghost.satisfied), [ghosts]);

  const renderGhostCards = (ghostList: GhostContributionDto[]) =>
    ghostList.map(ghost => (
      <GhostTransactionCard
        key={`ghost-${ghost.goalId}`}
        ghost={ghost}
        color={resolveGoalColor(ghost.categoryId)}
        onLogContribution={contribute}
        onOpenDialog={openGhostDialog}
      />
    ));

  // The key keeps an open form alive when a save switches the list between its two layouts.
  const renderOverlays = () => (
    <Fragment key="overlays">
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
    </Fragment>
  );

  const handleChangePage = (_: ChangeEvent<unknown>, value: number) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <Column spacing={1}>
        {isSmallScreen && <MobileTransactionsTotalsSkeleton />}
        <TransactionsCardsSkeleton />
      </Column>
    );
  }

  if (error) {
    return <TransactionsError refetch={refetch} />;
  }

  if (!transactions.length && pendingGhosts.length === 0 && !hasActiveFilters && !dialogGhost) {
    return <EntityEmpty entityName="transactions" icon={ReceiptLongIcon} />;
  }

  if (!transactions.length) {
    return (
      <Column spacing={1} flex={1} minHeight={0} overflow="hidden">
        <ScrollableColumn flex={1} sx={{ pr: 0.5 }}>
          {renderGhostCards(pendingGhosts)}
          {hasActiveFilters && <FilteredEmptyState />}
        </ScrollableColumn>
        {renderOverlays()}
      </Column>
    );
  }

  return (
    <Column spacing={1} flex={1} minHeight={0} overflow="hidden">
      {isSmallScreen && <MobileTransactionsTotals totals={sumLoadedTransactions(transactions)} />}
      <SwipeToDeleteHint />
      <ScrollableColumn flex={1} sx={{ pr: 0.5 }}>
        {renderGhostCards(pendingGhosts)}
        {dayGroups.map(group => (
          <TransactionDayCard key={group.dayKey} group={group} columns={columns} />
        ))}
        {isSmallScreen && hasNextPage && (
          <Box ref={loadMoreRef} display="flex" justifyContent="center" py={2}>
            <CircularProgress size={24} />
          </Box>
        )}
      </ScrollableColumn>
      {!isSmallScreen && !!pagination?.total && (
        <Box display="flex" justifyContent="center" py={2} sx={{ flexShrink: 0 }}>
          <Pagination
            count={pagination.totalPages}
            page={page}
            onChange={handleChangePage}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}
      {renderOverlays()}
    </Column>
  );
};

export default TransactionsCardsView;
