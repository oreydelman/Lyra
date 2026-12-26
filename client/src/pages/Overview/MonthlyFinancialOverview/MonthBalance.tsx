import SavingsIcon from '@mui/icons-material/Savings';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import BalanceHeadline from '@/components/features/overview/BalanceHeadline';
import IncomeUsageMeter from '@/components/features/overview/IncomeUsageMeter';
import OverviewMetric from '@/components/features/overview/OverviewMetric';
import ProjectedBalanceBreakdown from '@/components/features/overview/ProjectedBalanceBreakdown';
import MonthBalanceLayout from '@/pages/Overview/MonthlyFinancialOverview/MonthBalanceLayout';
import { AccountDto } from '@/types/Account';
import { BalanceForecastDto } from '@/types/BalanceForecast';

interface MonthBalanceProps {
  account: AccountDto;
  income: number;
  expenses: number;
  forecast?: BalanceForecastDto;
  checkButton?: ReactNode;
}

const MonthBalance = ({ account, income, expenses, forecast, checkButton }: MonthBalanceProps) => {
  const { t } = useTranslation('overview');
  const net = income - expenses;

  return (
    <MonthBalanceLayout
      balance={
        <BalanceHeadline
          balance={forecast?.currentBalance ?? account.balance}
          label={t('general.balance')}
          action={checkButton}
        />
      }
      projectedBalance={
        <BalanceHeadline
          balance={forecast?.projectedBalance ?? account.balance}
          label={t('general.projectedBalance')}
          tooltip={forecast && <ProjectedBalanceBreakdown {...forecast} />}
        />
      }
      income={
        <OverviewMetric
          icon={TrendingUpIcon}
          value={Math.abs(income)}
          label={t('general.income')}
          color="success"
        />
      }
      expenses={
        <OverviewMetric
          icon={TrendingDownIcon}
          value={Math.abs(expenses)}
          label={t('general.expenses')}
          color="error"
        />
      }
      net={
        <OverviewMetric
          icon={SavingsIcon}
          value={net}
          label={t('general.net')}
          color={net >= 0 ? 'success' : 'error'}
          hasColor
          hasSign
        />
      }
      usage={<IncomeUsageMeter income={income} expenses={expenses} />}
    />
  );
};

export default MonthBalance;
