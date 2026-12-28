import { RowEntrance } from '@oreydelman/myui/ui';
import { useState } from 'react';

import { useRecentTransactions } from '@/hooks/entities/useRecentTransactions';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';
import RecentTransactionRow from '@/pages/Overview/RecentTransactions/RecentTransactionRow';
import RecentTransactionsCard from '@/pages/Overview/RecentTransactions/RecentTransactionsCard';
import RecentTransactionsEmpty from '@/pages/Overview/RecentTransactions/RecentTransactionsEmpty';
import RecentTransactionsError from '@/pages/Overview/RecentTransactions/RecentTransactionsError';
import RecentTransactionsHeader from '@/pages/Overview/RecentTransactions/RecentTransactionsHeader';
import RecentTransactionsList from '@/pages/Overview/RecentTransactions/RecentTransactionsList';
import RecentTransactionsSkeleton from '@/pages/Overview/RecentTransactions/RecentTransactionsSkeleton';
import {
  useRecentRowCount,
  useRecentRowLimit,
} from '@/pages/Overview/RecentTransactions/useRecentRowCount';
import EditTransactionDialog from '@/pages/Transactions/components/EditTransactionDialog';
import { ExpandedTransactionDto } from '@/types/Transaction';
import { isJustAdded } from '@/utils/entities/justAddedTransactions';

interface RecentTransactionsProps {
  onAddTransaction: () => void;
}

const RecentTransactions = ({ onAddTransaction }: RecentTransactionsProps) => {
  const rowLimit = useRecentRowLimit();
  const { account } = useOverviewFilters();
  const { transactions, isLoading, isError, refetch } = useRecentTransactions(
    account?._id,
    rowLimit
  );
  const { containerRef, count, isFitMode } = useRecentRowCount(transactions.length);
  const [selected, setSelected] = useState<ExpandedTransactionDto>();

  if (isLoading) {
    return <RecentTransactionsSkeleton />;
  }

  const renderBody = () => {
    if (isError) {
      return <RecentTransactionsError retry={refetch} />;
    }

    if (transactions.length === 0) {
      return <RecentTransactionsEmpty onAddTransaction={onAddTransaction} />;
    }

    return (
      <RecentTransactionsList viewportRef={containerRef} isFitMode={isFitMode}>
        {transactions.slice(0, count).map(transaction => (
          <RowEntrance key={transaction._id} isNew={isJustAdded(transaction)}>
            <RecentTransactionRow transaction={transaction} onSelect={setSelected} />
          </RowEntrance>
        ))}
      </RecentTransactionsList>
    );
  };

  return (
    <RecentTransactionsCard>
      <RecentTransactionsHeader hasSeeAll={transactions.length > 0} />
      {renderBody()}
      {selected && (
        <EditTransactionDialog
          isOpen
          closeDialog={() => setSelected(undefined)}
          transaction={selected}
        />
      )}
    </RecentTransactionsCard>
  );
};

export default RecentTransactions;
