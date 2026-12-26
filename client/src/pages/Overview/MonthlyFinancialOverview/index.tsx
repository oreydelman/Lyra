import { usePageHeader } from '@oreydelman/myui/shell';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import BalanceCheckButton from '@/components/features/reconcile/BalanceCheckButton';
import BalanceCheckPrompt from '@/components/features/reconcile/BalanceCheckPrompt';
import { getBalanceCheckStatus } from '@/components/features/reconcile/getBalanceCheckStatus';
import ReconcileDialog from '@/components/features/reconcile/ReconcileDialog';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { useNavBarMonth } from '@/hooks/common/useNavBarMonth';
import { useOpen } from '@/hooks/common/useOpen';
import { useAccounts } from '@/hooks/entities/useAccounts';
import { useBalanceForecast } from '@/hooks/entities/useBalanceForecast';
import { useHasAccountTransactions } from '@/hooks/reconcile/useHasAccountTransactions';
import AccountSelect from '@/pages/Overview/MonthlyFinancialOverview/AccountSelect';
import BalanceCard from '@/pages/Overview/MonthlyFinancialOverview/BalanceCard';
import BalanceCardSkeleton from '@/pages/Overview/MonthlyFinancialOverview/BalanceCardSkeleton';
import MonthBalance from '@/pages/Overview/MonthlyFinancialOverview/MonthBalance';
import RetrospectiveOverview from '@/pages/Overview/MonthlyFinancialOverview/RetrospectiveOverview';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';
import { useAuth } from '@/providers/AuthProvider';
import { TransactionSummaryDto } from '@/types/Transaction';
import { formatCurrency } from '@/utils/currency';

const MonthlyFinancialOverview = () => {
  const { t } = useTranslation('overview');
  const { user } = useAuth();
  const { year, month, account, date, setDate, setAccount } = useOverviewFilters();

  const { data, isLoading } = useFetch<TransactionSummaryDto>({
    url: API_ROUTES.TRANSACTION_SUMMARY(year, month + 1, account?._id),
    queryKey: queryKeys.transactionSummary(year, month + 1, account?._id || ''),
    enabled: !!year && month >= 0 && !!account?._id,
  });

  const isPastMonth = date.isBefore(dayjs().startOf('month'));

  const { data: forecast, isLoading: isForecastLoading } = useBalanceForecast(
    year,
    month + 1,
    account,
    !isPastMonth && !!year && month >= 0
  );

  const { accounts } = useAccounts();
  const hasTransactions = useHasAccountTransactions(account?._id);
  const [isCheckOpen, openCheck, closeCheck] = useOpen();

  usePageHeader(t('pageTitle'));
  useNavBarMonth(date, setDate);

  const isCardLoading = isLoading || isForecastLoading;

  if (!account) {
    return isCardLoading ? <BalanceCardSkeleton month={date} /> : null;
  }

  const income = data?.monthlyIncome ?? 0;
  const expenses = data?.monthlyExpenses ?? 0;
  const canCheckBalance = !!hasTransactions && !isPastMonth;
  const isPromptDue = getBalanceCheckStatus(account.lastVerifiedAt) !== 'current';

  // The dialog stays outside the loading switch: adding rows changes the balance, which reloads
  // the card and would otherwise restart the check.
  return (
    <>
      {isCardLoading ? (
        <BalanceCardSkeleton
          month={date}
          hasCheckPrompt={isPromptDue && hasTransactions !== false}
          balanceSample={formatCurrency(account.balance, user?.displayCurrency ?? 'ILS')}
        />
      ) : (
        <BalanceCard
          accountSelect={
            <AccountSelect accounts={accounts} account={account} selectAccount={setAccount} />
          }
          checkPrompt={
            canCheckBalance &&
            isPromptDue && <BalanceCheckPrompt account={account} openCheck={openCheck} />
          }
        >
          {isPastMonth ? (
            <RetrospectiveOverview income={income} expenses={expenses} />
          ) : (
            <MonthBalance
              account={account}
              income={income}
              expenses={expenses}
              forecast={forecast}
              checkButton={
                canCheckBalance && <BalanceCheckButton account={account} openCheck={openCheck} />
              }
            />
          )}
        </BalanceCard>
      )}
      {isCheckOpen && <ReconcileDialog account={account} closeDialog={closeCheck} />}
    </>
  );
};

export default MonthlyFinancialOverview;
