import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { ExpandedTransactionDto } from '@/types/Transaction';

export const getRecentTransactionsRequest = (accountId: string, limit: number) => ({
  url: API_ROUTES.TRANSACTIONS_RECENT(accountId, limit),
  queryKey: queryKeys.recentTransactions(accountId, limit),
});

export const useRecentTransactions = (accountId: string | undefined, limit: number) => {
  const query = useFetch<{ data: ExpandedTransactionDto[] }>({
    ...getRecentTransactionsRequest(accountId ?? '', limit),
    enabled: !!accountId,
  });

  return { ...query, transactions: query.data?.data ?? [] };
};
