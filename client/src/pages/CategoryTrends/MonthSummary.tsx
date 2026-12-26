import { CategoryTrendMonth } from '@lyra/shared';
import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import TrendBadge from '@/components/features/categoryTrends/TrendBadge';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import StatLayout from '@/components/shared/ui/StatLayout';
import { MONTH_STAT } from '@/pages/CategoryTrends/styles';
import { formatMonthTitle } from '@/utils/entities/categoryTrends';

interface MonthSummaryProps {
  period: string;
  entry: CategoryTrendMonth | undefined;
}

const MonthSummary = ({ period, entry }: MonthSummaryProps) => {
  const { t } = useTranslation('categoryTrends');

  return (
    <StatLayout
      {...MONTH_STAT}
      label={formatMonthTitle(period)}
      value={<CurrencyText value={entry?.total ?? 0} variant="inherit" />}
      valueAction={entry && <TrendBadge delta={entry.delta} />}
    >
      {entry?.budget != null && (
        <Typography variant="body2" color="text.secondary">
          {t('chart.budget')}:{' '}
          <CurrencyText value={entry.budget} variant="inherit" color="inherit" />
        </Typography>
      )}
    </StatLayout>
  );
};

export default MonthSummary;
