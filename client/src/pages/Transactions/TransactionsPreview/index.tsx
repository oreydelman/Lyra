import { useMediaQuery, useTheme } from '@mui/material';
import { SlideOnChange } from '@oreydelman/myui/ui';

import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import TransactionsCardsView from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView';
import TransactionsTableView from '@/pages/Transactions/TransactionsPreview/TransactionsTableView';
import { getMonthPosition } from '@/utils/date';

const TransactionsPreview = () => {
  const theme = useTheme();
  const { selectedMonth } = useTransactionPageData();
  const showCards = useMediaQuery(theme.breakpoints.down('lg'));

  return (
    <SlideOnChange position={getMonthPosition(selectedMonth)} sx={{ flex: 1, minHeight: 0 }}>
      {showCards ? <TransactionsCardsView /> : <TransactionsTableView />}
    </SlideOnChange>
  );
};

export default TransactionsPreview;
