import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';

export const getAccountTransactionsCountRequest = (accountId: string) => ({
  url: `${API_ROUTES.ACCOUNTS}/${accountId}/linked-transactions`,
  queryKey: queryKeys.linkedTransactionsCount(accountId),
});

export const useHasAccountTransactions = (accountId: string | undefined) => {
  const { data } = useFetch<{ count: number }>({
    ...getAccountTransactionsCountRequest(accountId ?? ''),
    enabled: !!accountId,
  });

  return data ? data.count > 0 : undefined;
};
