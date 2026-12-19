import { Row } from '@oreydelman/myui/layout';

import TransactionDetailsToggle from '@/pages/Transactions/TransactionsFilters/TransactionDetailsToggle';
import TransactionFiltersButton from '@/pages/Transactions/TransactionsFilters/TransactionFiltersButton';
import TransactionSearchInput from '@/pages/Transactions/TransactionsFilters/TransactionSearchInput';

const MobileTransactionsFilters = () => (
  <Row alignItems="center" spacing={1} width="100%">
    <TransactionSearchInput />
    <TransactionDetailsToggle />
    <TransactionFiltersButton isIconOnly />
  </Row>
);

export default MobileTransactionsFilters;
