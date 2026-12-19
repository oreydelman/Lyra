import { useEffect } from 'react';

import { useTransactions } from '@/hooks/entities/useTransactions';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';

export const useTransactionsPageQuery = (isEnabled: boolean = true) => {
  const {
    selectedMonth,
    selectedCategoryIds,
    selectedAccountIds,
    selectedPaymentMethodIds,
    selectedType,
    search,
    page,
    setPage,
    pageSize,
  } = useTransactionPageData();

  const result = useTransactions(
    selectedMonth.year(),
    selectedMonth.month(),
    search,
    selectedCategoryIds,
    selectedAccountIds,
    selectedPaymentMethodIds,
    page,
    pageSize,
    selectedType,
    isEnabled
  );

  const lastPage = Math.max(1, result.pagination?.totalPages ?? 1);

  // Deleting the only row on the last page leaves that page empty, so step back to the new last one.
  useEffect(() => {
    if (result.pagination && page > lastPage) {
      setPage(lastPage);
    }
  }, [result.pagination, page, lastPage, setPage]);

  return result;
};
