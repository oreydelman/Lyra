import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { AccountDto } from '@/types/Account';
import { BalanceForecastDto } from '@/types/BalanceForecast';

// `month` is 1-based, matching the API.
export const getBalanceForecastRequest = (year: number, month: number, account: AccountDto) => ({
  url: API_ROUTES.ACCOUNT_FORECAST(account._id, year, month),
  queryKey: queryKeys.balanceForecast(year, month, account),
});

const isForecastOf = (
  queryKey: readonly unknown[] | undefined,
  year: number,
  month: number,
  accountId: string
) => queryKey?.[2] === year && queryKey[3] === month && queryKey[4] === accountId;

export const useBalanceForecast = (
  year: number,
  month: number,
  account: AccountDto | undefined,
  enabled: boolean
) =>
  useFetch<BalanceForecastDto>({
    ...(account
      ? getBalanceForecastRequest(year, month, account)
      : { url: '', queryKey: ['transactionSummary'] }),
    enabled: enabled && !!account,
    placeholderData: (previous, previousQuery) =>
      account && isForecastOf(previousQuery?.queryKey, year, month, account._id)
        ? previous
        : undefined,
  });
