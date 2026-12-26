import { Chip, LinearProgress, useTheme } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import BudgetChangeBadge from '@/components/features/budgets/BudgetChangeBadge';
import {
  BUDGET_BAR_STYLE,
  BUDGET_PERCENT_SIZE,
  BUDGET_ROW,
} from '@/components/features/budgets/styles';
import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { BudgetCategoryItem } from '@/utils/entities/budget';

import { getBudgetProgressColor } from './budgetColorUtils';

interface BudgetProgressRowProps {
  budget: BudgetCategoryItem;
  usageChange?: number | null;
  actions?: ReactNode;
}

const BudgetProgressRow = ({ budget, usageChange = null, actions }: BudgetProgressRowProps) => {
  const theme = useTheme();
  const progressColor = getBudgetProgressColor(budget.percent, theme);

  const backgroundColor =
    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  return (
    <Column spacing={0.5}>
      <ListRowLayout
        {...BUDGET_ROW}
        icon={<CategoryIconFrame color={budget.color} icon={budget.icon} />}
        title={budget.name}
        badge={usageChange !== null && <BudgetChangeBadge usageChange={usageChange} />}
        subtitle={
          <>
            <CurrencyText value={budget.spent} variant="inherit" color="inherit" />
            {' / '}
            <CurrencyText value={budget.limit} variant="inherit" color="inherit" />
          </>
        }
      />
      <Row spacing={1} alignItems="center" width="100%">
        <LinearProgress
          variant="determinate"
          value={Math.min(budget.percent, 100)}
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
          label={`${Math.round(budget.percent)}%`}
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
    </Column>
  );
};

export default BudgetProgressRow;
