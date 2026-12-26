import { Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import TransactionPreviewList from '@/components/features/transactions/TransactionPreviewList';
import TransactionPreviewListSkeleton from '@/components/features/transactions/TransactionPreviewList/TransactionPreviewListSkeleton';
import { useCategoryTransactions } from '@/hooks/entities/useCategoryTransactions';
import CategoryTrendsError from '@/pages/CategoryTrends/CategoryTrendsError';
import { LOADING_ROW_COUNT } from '@/pages/CategoryTrends/styles';
import TrendTransactionsSection from '@/pages/CategoryTrends/TrendTransactionsSection';
import { TrendSort } from '@/utils/entities/categoryTrends';

interface TrendTransactionsProps {
  categoryId: string | undefined;
  month: string;
  sort: TrendSort;
  onSortChange: (sort: TrendSort) => void;
}

const TrendTransactions = ({ categoryId, month, sort, onSortChange }: TrendTransactionsProps) => {
  const { t } = useTranslation('categoryTrends');
  const list = useCategoryTransactions(categoryId, month, sort);

  const renderBody = () => {
    if (list.isError) {
      return (
        <CategoryTrendsError message={t('error.transactions')} onRetry={() => list.refetch()} />
      );
    }

    if (list.isLoading) {
      return <TransactionPreviewListSkeleton rowCount={LOADING_ROW_COUNT} />;
    }

    if (list.transactions.length === 0) {
      return (
        <Typography variant="body2" color="text.secondary" sx={{ py: 3 }} align="center">
          {t('transactions.empty')}
        </Typography>
      );
    }

    return <TransactionPreviewList transactions={list.transactions} />;
  };

  return (
    <TrendTransactionsSection month={month} sort={sort} onSortChange={onSortChange}>
      {renderBody()}
      {list.hasNextPage && (
        <Button
          variant="outlined"
          disabled={list.isFetchingNextPage}
          onClick={() => list.fetchNextPage()}
          sx={{ alignSelf: 'center' }}
        >
          {t('transactions.showMore')}
        </Button>
      )}
    </TrendTransactionsSection>
  );
};

export default TrendTransactions;
