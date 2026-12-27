import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { useAuth } from '@/providers/AuthProvider';

export interface TransactionsCountDto {
  total: number;
  recurringTemplates: number;
}

export const TRANSACTIONS_COUNT_REQUEST = {
  url: `${API_ROUTES.TRANSACTIONS}/count`,
  queryKey: queryKeys.transactionsCount(),
};

export const useHasAnyTransaction = () => {
  const { user } = useAuth();

  const query = useFetch<TransactionsCountDto>({
    ...TRANSACTIONS_COUNT_REQUEST,
    enabled: !!user,
  });

  const total = query.data?.total ?? 0;
  const recurringTemplates = query.data?.recurringTemplates ?? 0;

  return {
    hasAnyTransaction: total + recurringTemplates > 0,
    // False while unknown, so a slow or failed count never hides someone's transactions.
    hasNoTransactions: !!query.data && total + recurringTemplates === 0,
    isLoading: query.isLoading,
  };
};
