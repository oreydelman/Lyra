import { QueryClient } from '@tanstack/react-query';
import dayjs, { Dayjs } from 'dayjs';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES, ROUTES } from '@/constants/Routes';
import {
  TRANSACTIONS_COUNT_REQUEST,
  TransactionsCountDto,
} from '@/hooks/business/useHasAnyTransaction';
import { markAsOpeningData } from '@/hooks/common/openingData';
import { ApiResponse, fetchApi } from '@/hooks/common/useFetch';
import { ACCOUNTS_REQUEST } from '@/hooks/entities/useAccounts';
import { getBalanceForecastRequest } from '@/hooks/entities/useBalanceForecast';
import { getBudgetsRequest } from '@/hooks/entities/useBudgets';
import { CATEGORIES_REQUEST } from '@/hooks/entities/useCategories';
import { getCategoryTrendsRequest } from '@/hooks/entities/useCategoryTrends';
import { PAYMENT_METHODS_REQUEST } from '@/hooks/entities/usePaymentMethods';
import { getRecentTransactionsRequest } from '@/hooks/entities/useRecentTransactions';
import { getTransactionCalendarRequest } from '@/hooks/entities/useTransactionCalendar';
import { REVIEW_COUNT_REQUEST } from '@/hooks/entities/useTransactionReview';
import { getTransactionsPageRequest } from '@/hooks/entities/useTransactions';
import { getTransactionSummaryRequest } from '@/hooks/entities/useTransactionSummary';
import { getAccountTransactionsCountRequest } from '@/hooks/reconcile/useHasAccountTransactions';
import { recallAccountId, rememberAccount } from '@/pages/Overview/opening/rememberedAccount';
import { AccountDto } from '@/types/Account';
import { BalanceForecastDto } from '@/types/BalanceForecast';
import { isRunningStandalone } from '@/utils/device';
import { sortPrimaryFirst } from '@/utils/entities/account';
import { MONTHS_NEEDED_FOR_DELTA, toMonthKey } from '@/utils/entities/categoryTrends';

interface OpeningRequest {
  url: string;
  queryKey: unknown[];
}

const USER_REQUEST: OpeningRequest = { url: API_ROUTES.AUTH.ME, queryKey: queryKeys.user() };

/**
 * Sends everything the first screen needs at once, instead of the user first, then the accounts, and the
 * overview's own data only after that. The screens find the answers, or the requests still on their way,
 * under the keys their own hooks use.
 */
export const startOpening = (queryClient: QueryClient, workspaceId: string, rowLimit: number) => {
  void load(queryClient, USER_REQUEST);

  const accountsLoaded = load(queryClient, ACCOUNTS_REQUEST);
  const essentialsLoaded = Promise.all([
    accountsLoaded,
    load(queryClient, PAYMENT_METHODS_REQUEST),
    load(queryClient, TRANSACTIONS_COUNT_REQUEST),
  ]);

  if (!opensOnOverview()) {
    return;
  }

  const month = dayjs();
  const rememberedId = recallAccountId(workspaceId);

  if (rememberedId) {
    loadOverview(queryClient, month, rememberedId, rowLimit);
    void loadForecastEarly(queryClient, month, rememberedId, accountsLoaded);
  }

  // The first time on a device, or after the main account changed, the account is only known here.
  void essentialsLoaded.then(() => {
    const account = findOverviewAccount(queryClient);

    if (!account) {
      return;
    }

    rememberAccount({ workspaceId, accountId: account._id });

    if (account._id !== rememberedId) {
      loadOverview(queryClient, month, account._id, rowLimit);
      void load(queryClient, getForecastRequest(month, account));
    }
  });
};

const load = (
  queryClient: QueryClient,
  { url, queryKey }: OpeningRequest,
  queryFn: () => Promise<ApiResponse<unknown>> = () => fetchApi(url)
) => {
  markAsOpeningData(queryKey);

  return queryClient.prefetchQuery({ queryKey, queryFn });
};

const opensOnOverview = () => {
  const { pathname } = window.location;

  return pathname === ROUTES.OVERVIEW_URL || (pathname === ROUTES.HOME_URL && isRunningStandalone());
};

const loadOverview = (
  queryClient: QueryClient,
  month: Dayjs,
  accountId: string,
  rowLimit: number
) => {
  const year = month.year();
  const monthIndex = month.month();

  [
    getTransactionSummaryRequest(year, monthIndex + 1, accountId),
    getTransactionCalendarRequest(month, accountId),
    getTransactionsPageRequest({ year, month: monthIndex }, 1),
    CATEGORIES_REQUEST,
    getBudgetsRequest(year, monthIndex),
    getRecentTransactionsRequest(accountId, rowLimit),
    getAccountTransactionsCountRequest(accountId),
    REVIEW_COUNT_REQUEST,
    getCategoryTrendsRequest(toMonthKey(month), MONTHS_NEEDED_FOR_DELTA),
  ].forEach(request => void load(queryClient, request));
};

const getForecastRequest = (month: Dayjs, account: AccountDto) =>
  getBalanceForecastRequest(month.year(), month.month() + 1, account);

// The forecast is stored under the account's balance, which only the accounts list tells. Its request
// needs just the id, so it leaves now and its answer is stored once the list is here.
const loadForecastEarly = async (
  queryClient: QueryClient,
  month: Dayjs,
  accountId: string,
  accountsLoaded: Promise<void>
) => {
  const url = API_ROUTES.ACCOUNT_FORECAST(accountId, month.year(), month.month() + 1);
  const earlyAnswer = fetchApi<BalanceForecastDto>(url).catch(() => undefined);

  await accountsLoaded;

  const account = readAccounts(queryClient).find(({ _id }) => _id === accountId);

  if (account) {
    await load(
      queryClient,
      getForecastRequest(month, account),
      async () => (await earlyAnswer) ?? fetchApi(url)
    );
  }
};

const readAccounts = (queryClient: QueryClient) =>
  queryClient.getQueryData<ApiResponse<AccountDto[]>>(ACCOUNTS_REQUEST.queryKey)?.data ?? [];

// Someone still in first run doesn't see the overview, so nothing is loaded for it.
const findOverviewAccount = (queryClient: QueryClient) => {
  const count = queryClient.getQueryData<ApiResponse<TransactionsCountDto>>(
    TRANSACTIONS_COUNT_REQUEST.queryKey
  )?.data;
  const hasAnyTransaction = !!count && count.total + count.recurringTemplates > 0;

  return hasAnyTransaction ? sortPrimaryFirst(readAccounts(queryClient))[0] : undefined;
};
