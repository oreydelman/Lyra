import SavingsIcon from '@mui/icons-material/Savings';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { Box, Skeleton } from '@mui/material';
import { useTranslation } from 'react-i18next';

import {
  BALANCE_STAT,
  getMetricIconStyle,
  LABEL_ACTION_SIZE,
  METRIC_ROW,
  USAGE_BAR_HEIGHT,
} from '@/components/features/overview/styles';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import SkeletonText from '@/components/shared/ui/SkeletonText';
import StatLayout from '@/components/shared/ui/StatLayout';
import MonthBalanceLayout from '@/pages/Overview/MonthlyFinancialOverview/MonthBalanceLayout';

const SAMPLE_AMOUNT = '₪10,000';
const METRICS = {
  income: TrendingUpIcon,
  expenses: TrendingDownIcon,
  net: SavingsIcon,
};

interface MonthBalanceSkeletonProps {
  // The account's last known balance: the new one is nearly always as wide.
  balanceSample?: string;
}

const MonthBalanceSkeleton = ({ balanceSample = SAMPLE_AMOUNT }: MonthBalanceSkeletonProps) => {
  const { t } = useTranslation('overview');

  const renderBalance = (label: string) => (
    <StatLayout
      {...BALANCE_STAT}
      value={<SkeletonText variant="inherit" sample={balanceSample} />}
      label={label}
      labelAction={
        <Skeleton variant="circular" width={LABEL_ACTION_SIZE} height={LABEL_ACTION_SIZE} />
      }
    />
  );

  const renderMetric = (metric: keyof typeof METRICS) => {
    const Icon = METRICS[metric];

    return (
      <ListRowLayout
        {...METRIC_ROW}
        icon={
          <Box sx={getMetricIconStyle()}>
            <Icon color="disabled" />
          </Box>
        }
        title={<SkeletonText variant="inherit" sample={SAMPLE_AMOUNT} />}
        subtitle={t(`general.${metric}`)}
      />
    );
  };

  return (
    <MonthBalanceLayout
      balance={renderBalance(t('general.balance'))}
      projectedBalance={renderBalance(t('general.projectedBalance'))}
      income={renderMetric('income')}
      expenses={renderMetric('expenses')}
      net={renderMetric('net')}
      usage={
        <>
          <Skeleton variant="rectangular" height={USAGE_BAR_HEIGHT} sx={{ borderRadius: 4 }} />
          <SkeletonText variant="caption" width={96} />
        </>
      }
    />
  );
};

export default MonthBalanceSkeleton;
