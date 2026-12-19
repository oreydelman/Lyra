import { Divider } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import TransactionsTotals from '@/pages/Transactions/components/TransactionsTotals';
import TransactionActions from '@/pages/Transactions/TransactionActions';
import TransactionFiltersButton from '@/pages/Transactions/TransactionsFilters/TransactionFiltersButton';
import TransactionSearchInput from '@/pages/Transactions/TransactionsFilters/TransactionSearchInput';
import TransactionTypeToggle from '@/pages/Transactions/TransactionsToolbar/TransactionTypeToggle';
import { useTransactionsPageQuery } from '@/pages/Transactions/useTransactionsPageQuery';

interface TransactionsToolbarProps {
  openCreateDialog: () => void;
}

const TransactionsToolbar = ({ openCreateDialog }: TransactionsToolbarProps) => {
  const { totals, isLoading } = useTransactionsPageQuery();

  return (
    <Column sx={{ flexShrink: 0 }}>
      <Column spacing={1.5} sx={{ p: 2 }}>
        <Row alignItems="center" flexWrap="wrap" sx={{ gap: 1.5 }}>
          <TransactionSearchInput />
          <TransactionTypeToggle />
          <TransactionFiltersButton />
          <TransactionActions openCreateDialog={openCreateDialog} />
        </Row>
        <TransactionsTotals totals={totals} isLoading={isLoading} />
      </Column>
      <Divider />
    </Column>
  );
};

export default TransactionsToolbar;
