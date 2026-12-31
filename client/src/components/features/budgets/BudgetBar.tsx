import { Chip, LinearProgress, useTheme } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { getBudgetProgressColor } from '@/components/features/budgets/budgetColorUtils';
import { BUDGET_BAR_STYLE, BUDGET_PERCENT_SIZE } from '@/components/features/budgets/styles';

interface BudgetBarProps {
  percent: number;
  label: string;
  actions?: ReactNode;
}

const BudgetBar = ({ percent, label, actions }: BudgetBarProps) => {
  const theme = useTheme();
  const progressColor = getBudgetProgressColor(percent, theme);

  const backgroundColor =
    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  return (
    <Row spacing={1} alignItems="center" width="100%">
      <LinearProgress
        variant="determinate"
        value={Math.min(percent, 100)}
        aria-label={label}
        sx={{
          ...BUDGET_BAR_STYLE,
          backgroundColor,
          '& .MuiLinearProgress-bar': {
            backgroundColor: progressColor,
            borderRadius: BUDGET_BAR_STYLE.borderRadius,
          },
        }}
      />
      <Chip
        label={`${Math.round(percent)}%`}
        size="small"
        sx={{
          ...BUDGET_PERCENT_SIZE,
          backgroundColor: `${progressColor}20`,
          color: progressColor,
          fontWeight: 600,
        }}
      />
      {actions}
    </Row>
  );
};

export default BudgetBar;
