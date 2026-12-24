import SavingsIcon from '@mui/icons-material/Savings';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import {
  alpha,
  Card,
  Divider,
  Grid,
  MenuItem,
  TextField,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { usePageHeader } from '@oreydelman/myui/shell';
import dayjs from 'dayjs';
import { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import AccountMenuItem from '@/components/features/accounts/AccountMenuItem';
import BalanceHeadline from '@/components/features/overview/BalanceHeadline';
import IncomeUsageMeter from '@/components/features/overview/IncomeUsageMeter';
import OverviewMetric from '@/components/features/overview/OverviewMetric';
import ProjectedBalanceBreakdown from '@/components/features/overview/ProjectedBalanceBreakdown';
import BalanceCheckButton from '@/components/features/reconcile/BalanceCheckButton';
import BalanceCheckPrompt from '@/components/features/reconcile/BalanceCheckPrompt';
import { getBalanceCheckStatus } from '@/components/features/reconcile/getBalanceCheckStatus';
import ReconcileDialog from '@/components/features/reconcile/ReconcileDialog';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { useIsMobile } from '@/hooks/common/useIsMobile';
import { useNavBarMonth } from '@/hooks/common/useNavBarMonth';
import { useOpen } from '@/hooks/common/useOpen';
import { useAccounts } from '@/hooks/entities/useAccounts';
import { useBalanceForecast } from '@/hooks/entities/useBalanceForecast';
import { useHasAccountTransactions } from '@/hooks/reconcile/useHasAccountTransactions';
import MonthlyFinancialOverviewSkeleton from '@/pages/Overview/MonthlyFinancialOverview/MonthlyFinancialOverviewSkeleton';
import RetrospectiveOverview from '@/pages/Overview/MonthlyFinancialOverview/RetrospectiveOverview';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';
import { TransactionSummaryDto } from '@/types/Transaction';

const MonthlyFinancialOverview = () => {
  const { t } = useTranslation('overview');
  const theme = useTheme();
  const { year, month, account, date, setDate, setAccount } = useOverviewFilters();

  const isNotPC = useMediaQuery(theme.breakpoints.down('lg'));
  const isMobile = useIsMobile();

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

  const changeAccount = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = accounts.find(a => a._id === e.target.value);

    if (selected) {
      setAccount(selected);
    }
  };

  const isCardLoading = isLoading || isForecastLoading;

  if (!account) {
    return isCardLoading ? <MonthlyFinancialOverviewSkeleton /> : null;
  }

  const income = data?.monthlyIncome ?? 0;
  const expenses = data?.monthlyExpenses ?? 0;
  const net = income - expenses;

  const currentBalance = forecast?.currentBalance ?? account.balance;
  const projected = forecast?.projectedBalance ?? account.balance;

  const projectedTooltip = forecast && <ProjectedBalanceBreakdown {...forecast} />;
  const canCheckBalance = hasTransactions && !isPastMonth;
  const hasCheckPrompt =
    canCheckBalance && getBalanceCheckStatus(account.lastVerifiedAt) !== 'current';

  // The dialog stays outside the loading switch: adding rows changes the balance, which reloads
  // the card and would otherwise restart the check.
  return (
    <>
      {isCardLoading ? (
        <MonthlyFinancialOverviewSkeleton />
      ) : (
        <Grid size={{ xs: 12, md: 6, lg: 5, xl: 4 }}>
          <Card sx={{ p: 3, height: '100%' }}>
            <Column height={'100%'} justifyContent={'center'} spacing={2}>
              <Row
                alignItems="center"
                justifyContent={isMobile && !hasCheckPrompt ? 'center' : 'space-between'}
                spacing={1}
              >
                <TextField
                  select
                  value={account?._id || 'noAccounts'}
                  onChange={changeAccount}
                  sx={{
                    width: 200,
                    minWidth: 0,
                    '& .MuiOutlinedInput-root': {
                      height: 40,
                      borderRadius: '8px',
                      backgroundColor: alpha(theme.palette.background.paper, 0.4),
                    },
                  }}
                  disabled={accounts?.length === 0}
                >
                  {accounts?.length === 0 && (
                    <MenuItem key={'noAccounts'} value={'noAccounts'}>
                      <AccountMenuItem
                        account={{
                          name: t('accountSelector.placeholder'),
                          icon: 'AccountBalance',
                          accountNumber: '123',
                          balance: 23,
                          institution: 'Leumi',
                          isPrimary: false,
                          _id: 'empty account',
                          checkpointBalance: 0,
                        }}
                      />
                    </MenuItem>
                  )}
                  {accounts.map(account => (
                    <MenuItem key={account._id} value={account._id}>
                      <AccountMenuItem account={account} />
                    </MenuItem>
                  ))}
                </TextField>
                {canCheckBalance && <BalanceCheckPrompt account={account} openCheck={openCheck} />}
              </Row>
              {isPastMonth ? (
                <RetrospectiveOverview income={income} expenses={expenses} />
              ) : (
                <>
                  <Row spacing={1} alignItems="center" justifyContent="space-evenly">
                    <BalanceHeadline
                      balance={currentBalance}
                      label={t('general.balance')}
                      action={
                        canCheckBalance && (
                          <BalanceCheckButton account={account} openCheck={openCheck} />
                        )
                      }
                    />
                    <Divider
                      orientation="vertical"
                      flexItem
                      sx={{ mx: 2, borderColor: 'divider' }}
                    />
                    <BalanceHeadline
                      balance={projected}
                      label={t('general.projectedBalance')}
                      tooltip={projectedTooltip}
                    />
                  </Row>
                  <Column spacing={1}>
                    <Row spacing={2} justifyContent="space-evenly">
                      <OverviewMetric
                        icon={TrendingUpIcon}
                        value={Math.abs(income)}
                        label={t('general.income')}
                        color="success"
                      />
                      <OverviewMetric
                        icon={TrendingDownIcon}
                        value={Math.abs(expenses)}
                        label={t('general.expenses')}
                        color="error"
                      />
                      {!isNotPC && (
                        <OverviewMetric
                          icon={SavingsIcon}
                          value={net}
                          label={t('general.net')}
                          color={net >= 0 ? 'success' : 'error'}
                          hasColor
                          hasSign
                        />
                      )}
                    </Row>
                    <IncomeUsageMeter income={income} expenses={expenses} />
                  </Column>
                </>
              )}
            </Column>
          </Card>
        </Grid>
      )}
      {isCheckOpen && <ReconcileDialog account={account} closeDialog={closeCheck} />}
    </>
  );
};

export default MonthlyFinancialOverview;
