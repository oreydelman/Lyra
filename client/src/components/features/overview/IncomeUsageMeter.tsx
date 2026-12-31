import { LinearProgress, Typography, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { USAGE_BAR_HEIGHT } from '@/components/features/overview/styles';

interface IncomeUsageMeterProps {
  income: number;
  expenses: number;
}

const IncomeUsageMeter = ({ income, expenses }: IncomeUsageMeterProps) => {
  const { t } = useTranslation('overview');
  const usage = income > 0 ? Math.min((expenses / income) * 100, 100) : 0;
  const usageText = t('incomeUsageMeter.percentSpent', { percent: usage.toFixed(0) });
  const theme = useTheme();

  const backgroundColor =
    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  return (
    <>
      <LinearProgress
        variant="determinate"
        value={usage}
        aria-label={usageText}
        sx={{
          height: USAGE_BAR_HEIGHT,
          borderRadius: 4,
          backgroundColor,
          '& .MuiLinearProgress-bar': {
            borderRadius: 4,
            backgroundColor:
              usage < 80 ? 'success.main' : usage < 100 ? 'warning.main' : 'error.main',
          },
        }}
      />
      <Typography variant="caption" color="text.secondary">
        {usageText}
      </Typography>
    </>
  );
};

export default IncomeUsageMeter;
