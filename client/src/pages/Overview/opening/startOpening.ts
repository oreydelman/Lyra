import { QueryClient } from '@tanstack/react-query';
import dayjs, { Dayjs } from 'dayjs';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES, ROUTES } from '@/constants/Routes';
import { TRANSACTIONS_COUNT_REQUEST } from '@/hooks/business/useHasAnyTransaction';
import { markAsOpeningData } from '@/hooks/common/openingData';
import { ApiResponse, fetchApi } from '@/hooks/common/useFetch';
import { ACCOUNTS_REQUEST } from '@/hooks/entities/useAccounts';
import { getBalanceForecastRequest } from '@/hooks/entities/useBalanceForecast';
import { getBudgetsRequest } from '@/hooks/entities/useBudgets';
import { getCashTimelineRequest } from '@/hooks/entities/useCashTimeline';
import { CATEGORIES_REQUEST } from '@/hooks/entities/useCategories';
import { getCategoryTrendsRequest } from '@/hooks/entities/useCategoryTrends';
import { PAYMENT_METHODS_REQUEST } from '@/hooks/entities/usePaymentMethods';
import { getRecentTransactionsRequest } from '@/hooks/entities/useRecentTransactions';
import { getTransactionCalendarRequest } from '@/hooks/entities/useTransactionCalendar';
import { REVIEW_COUNT_REQUEST } from '@/hooks/entities/useTransactionReview';
import { getTransactionsPageRequest } from '@/hooks/entities/useTransactions';
import { getTransactionSummaryRequest } from '@/hooks/entities/useTransactionSummary';
import { getAccountTransactionsCountRequest } from '@/hooks/reconcile/useHasAccountTransactions';
import { readMoneyView } from '@/pages/Overview/MoneyCard/useMoneyView';
import { AccountDto } from '@/types/Account';
import { sortPrimaryFirst } from '@/utils/entities/account';
import { MONTHS_NEEDED_FOR_DELTA, toMonthKey } from '@/utils/entities/categoryTrends';

interface OpeningRequest {
  url: string;
  queryKey: unknown[];
}

interface OpeningOptions {
  hasCompletedOnboarding: boolean;
  recentRowLimit: number;
}

const USER_REQUEST: OpeningRequest = { url: API_ROUTES.AUTH.ME, queryKey: queryKeys.user() };

/**
 * Loads the overview while the opening animation is on, instead of the user first, then the accounts,
 * and the overview's own data only once the animation is gone. The screens find the answers, or the
 * requests still on their way, under the keys their own hooks use.
 */
export const startOpening = (
  queryClient: QueryClient,
  { hasCompletedOnboarding, recentRowLimit }: OpeningOptions
) => {
  const month = dayjs();

  void load(queryClient, USER_REQUEST);
  const accountsLoaded = load(queryClient, ACCOUNTS_REQUEST);
  void load(queryClient, PAYMENT_METHODS_REQUEST);
  void load(queryClient, TRANSACTIONS_COUNT_REQUEST);

  // Someone still in first run doesn't see the overview, so nothing is loaded for it.
  if (!hasCompletedOnboarding || !opensOnOverview()) {
    return;
  }

  getMonthRequests(month).forEach(request => void load(queryClient, request));

  void accountsLoaded.then(() => {
    const account = findPrimaryAccount(queryClient);

    if (account) {
      getAccountRequests(month, account, recentRowLimit).forEach(
        request => void load(queryClient, request)
      );
    }
  });
};

const load = (queryClient: QueryClient, { url, queryKey }: OpeningRequest) => {
  markAsOpeningData(queryKey);

  return queryClient.prefetchQuery({ queryKey, queryFn: () => fetchApi(url) });
};

const opensOnOverview = () => {
  const { pathname } = window.location;

  return pathname === ROUTES.OVERVIEW_URL || pathname === ROUTES.HOME_URL;
};

const getMonthRequests = (month: Dayjs): OpeningRequest[] => [
  getTransactionsPageRequest({ year: month.year(), month: month.month() }, 1),
  CATEGORIES_REQUEST,
  getBudgetsRequest(month.year(), month.month()),
  REVIEW_COUNT_REQUEST,
  getCategoryTrendsRequest(toMonthKey(month), MONTHS_NEEDED_FOR_DELTA),
];

const getAccountRequests = (
  month: Dayjs,
  account: AccountDto,
  recentRowLimit: number
): OpeningRequest[] => [
  getBalanceForecastRequest(month.year(), month.month() + 1, account),
  getTransactionSummaryRequest(month.year(), month.month() + 1, account._id),
  readMoneyView() === 'timeline'
    ? getCashTimelineRequest(account)
    : getTransactionCalendarRequest(month, account._id),
  getRecentTransactionsRequest(account._id, recentRowLimit),
  getAccountTransactionsCountRequest(account._id),
];

const findPrimaryAccount = (queryClient: QueryClient): AccountDto | undefined => {
  const accounts = queryClient.getQueryData<ApiResponse<AccountDto[]>>(ACCOUNTS_REQUEST.queryKey);

  return sortPrimaryFirst(accounts?.data ?? [])[0];
};
