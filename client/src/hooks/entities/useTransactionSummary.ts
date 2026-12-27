import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { TransactionSummaryDto } from '@/types/Transaction';

// `month` is 1-based, matching the API.
export const getTransactionSummaryRequest = (year: number, month: number, accountId?: string) => ({
  url: API_ROUTES.TRANSACTION_SUMMARY(year, month, accountId),
  queryKey: queryKeys.transactionSummary(year, month, accountId ?? ''),
});

export const useTransactionSummary = (year: number, month: number, accountId?: string) =>
  useFetch<TransactionSummaryDto>({
    ...getTransactionSummaryRequest(year, month, accountId),
    enabled: !!year && month >= 1 && !!accountId,
  });
