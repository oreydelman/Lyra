import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { AccountDto } from '@/types/Account';
import { CashTimelineDto } from '@/types/CashTimeline';

export const getCashTimelineRequest = (account: AccountDto) => ({
  url: API_ROUTES.CASH_TIMELINE(account._id),
  queryKey: queryKeys.cashTimeline(account),
});

export const useCashTimeline = (account: AccountDto | undefined) => {
  const { data: timeline, ...query } = useFetch<CashTimelineDto>({
    ...(account
      ? getCashTimelineRequest(account)
      : { url: '', queryKey: queryKeys.allCashTimelines() }),
    enabled: !!account,
    placeholderData: (previous, previousQuery) =>
      account && previousQuery?.queryKey?.[2] === account._id ? previous : undefined,
  });

  return { ...query, timeline };
};
