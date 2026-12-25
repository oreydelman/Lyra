import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { API_ROUTES } from '@/constants/Routes';
import { queryKeys } from '@/constants/queryKeys';
import { fetchApi } from '@/hooks/common/useFetch';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { getInfiniteTransactionsQuery } from '@/hooks/entities/useInfiniteTransactions';
import { getTransactionsPageRequest } from '@/hooks/entities/useTransactions';
import { useAuth } from '@/providers/AuthProvider';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';

// Loads the months either side ahead of time, so the month arrows show them without a skeleton.
export const usePrefetchAdjacentMonths = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isSmallScreen = useIsSmallScreen();
  const {
    selectedMonth,
    selectedCategoryIds,
    selectedAccountIds,
    selectedPaymentMethodIds,
    selectedType,
    search,
    pageSize,
    hasActiveFilters,
  } = useTransactionPageData();
  const month = selectedMonth.format('YYYY-MM');

  useEffect(() => {
    if (!user || hasActiveFilters) {
      return;
    }

    [selectedMonth.subtract(1, 'month'), selectedMonth.add(1, 'month')].forEach(adjacent => {
      const filters = {
        year: adjacent.year(),
        month: adjacent.month(),
        search,
        categoryIds: selectedCategoryIds,
        accountIds: selectedAccountIds,
        paymentMethodIds: selectedPaymentMethodIds,
        type: selectedType,
      };
      const yearMonth = adjacent.format('YYYY-MM');

      void queryClient.prefetchQuery({
        queryKey: queryKeys.goalGhosts(yearMonth),
        queryFn: () => fetchApi(API_ROUTES.GOAL_GHOSTS(yearMonth)),
      });

      if (isSmallScreen) {
        void queryClient.prefetchInfiniteQuery(getInfiniteTransactionsQuery(filters));
        return;
      }

      const { url, queryKey } = getTransactionsPageRequest(filters, 1, pageSize);
      void queryClient.prefetchQuery({ queryKey, queryFn: () => fetchApi(url) });
    });
    // The month string stands for selectedMonth, which is a new object on every change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, user, isSmallScreen, pageSize, hasActiveFilters]);
};
