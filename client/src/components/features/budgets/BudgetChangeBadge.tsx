import { useTheme } from '@mui/material';
import { MetricChip } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { getTrendColor, getTrendIcon } from '@/components/shared/ui/trendColor';

interface BudgetChangeBadgeProps {
  usageChange: number;
}

const BudgetChangeBadge = ({ usageChange }: BudgetChangeBadgeProps) => {
  const { t } = useTranslation('budgets');
  const theme = useTheme();

  const isIncrease = usageChange > 0;
  const sign = isIncrease ? '+' : '';
  const direction = isIncrease ? 'up' : 'down';

  return (
    <MetricChip
      label={`${sign}${usageChange}%`}
      color={getTrendColor(direction, theme)}
      icon={getTrendIcon(direction)}
      tooltip={t('vsLastMonth')}
      isLtr
    />
  );
};

export default BudgetChangeBadge;
