import { TableBody, TableCell, TableRow } from '@mui/material';
import { Fragment } from 'react';

import { useCategories } from '@/hooks/entities/useCategories';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import FilteredEmptyState from '@/pages/Transactions/TransactionsPreview/FilteredEmptyState';
import MonthEmptyState from '@/pages/Transactions/TransactionsPreview/MonthEmptyState';
import GhostTransactionRow from '@/pages/Transactions/TransactionsPreview/GhostTransactionRow';
import TransactionDayRow from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionsTableBody/TransactionDayRow';
import TransactionTableRow from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionsTableBody/TransactionTableRow';
import { TransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';
import type { GhostContributionDto } from '@/types/Goal';
import { TransactionDayGroup } from '@/utils/entities/transactionDays';

interface TransactionTableBodyProps {
  dayGroups: TransactionDayGroup[];
  columns: TransactionListColumns;
  ghosts: GhostContributionDto[];
  onLogContribution: (ghost: GhostContributionDto) => void;
  onOpenGhostDialog: (ghost: GhostContributionDto) => void;
}

const FALLBACK_GOAL_COLOR = '#9ca3af';
const ALWAYS_VISIBLE_COLUMNS = 5;

const TransactionTableBody = ({
  dayGroups,
  columns,
  ghosts,
  onLogContribution,
  onOpenGhostDialog,
}: TransactionTableBodyProps) => {
  const { categories } = useCategories();
  const { hasActiveFilters } = useTransactionPageData();

  const resolveGoalColor = (categoryId: string): string =>
    categories.find(c => c._id === categoryId)?.color ?? FALLBACK_GOAL_COLOR;

  const columnCount = ALWAYS_VISIBLE_COLUMNS + Number(columns.hasMultipleAccounts);
  const pendingGhosts = ghosts.filter(ghost => !ghost.satisfied);
  const hasTransactions = dayGroups.length > 0;
  const showEmptyRow = !hasTransactions && (hasActiveFilters || pendingGhosts.length === 0);

  return (
    <TableBody>
      {pendingGhosts.map(ghost => (
        <GhostTransactionRow
          key={`ghost-${ghost.goalId}`}
          ghost={ghost}
          color={resolveGoalColor(ghost.categoryId)}
          hasMultipleAccounts={columns.hasMultipleAccounts}
          onLogContribution={onLogContribution}
          onOpenDialog={onOpenGhostDialog}
        />
      ))}
      {showEmptyRow && (
        <TableRow sx={{ height: '100%' }}>
          <TableCell colSpan={columnCount} align="center" sx={{ verticalAlign: 'middle' }}>
            {hasActiveFilters ? (
              <FilteredEmptyState />
            ) : (
              <MonthEmptyState />
            )}
          </TableCell>
        </TableRow>
      )}
      {dayGroups.map(group => (
        <Fragment key={group.dayKey}>
          <TransactionDayRow group={group} columnCount={columnCount} />
          {group.transactions.map(tx => (
            <TransactionTableRow key={tx._id} transaction={tx} columns={columns} />
          ))}
        </Fragment>
      ))}
    </TableBody>
  );
};

export default TransactionTableBody;
