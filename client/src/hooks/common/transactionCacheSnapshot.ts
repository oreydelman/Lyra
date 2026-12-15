import { QueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/constants/queryKeys';
import { ApiResponse, PaginationMeta } from '@/hooks/common/useFetch';
import { ExpandedTransactionDto, TransactionDto } from '@/types/Transaction';

type TransactionsResponse = ApiResponse<{ data: TransactionDto[]; pagination?: PaginationMeta }>;

type CacheSnapshot = [readonly unknown[], TransactionsResponse | undefined][];

// Returns a function that puts the removed transaction back.
export const removeTransactionFromCache = (queryClient: QueryClient, transactionId: string) => {
  const snapshot: CacheSnapshot = [];
  const queries = queryClient.getQueriesData<TransactionsResponse>({
    queryKey: queryKeys.allTransactions(),
  });

  for (const [key, response] of queries) {
    snapshot.push([key, response ? structuredClone(response) : undefined]);

    if (Array.isArray(response?.data?.data)) {
      queryClient.setQueryData(key, withoutTransaction(response, transactionId));
    }
  }

  return () => snapshot.forEach(([key, response]) => queryClient.setQueryData(key, response));
};

const withoutTransaction = (
  response: TransactionsResponse,
  transactionId: string
): TransactionsResponse => {
  const { data: transactions, pagination } = response.data;

  return {
    ...response,
    data: {
      ...response.data,
      data: transactions.filter(
        transaction =>
          transaction._id !== transactionId &&
          (transaction as ExpandedTransactionDto).originalId !== transactionId
      ),
      pagination: pagination
        ? { ...pagination, total: Math.max(0, pagination.total - 1) }
        : undefined,
    },
  };
};
