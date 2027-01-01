import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import BudgetAmounts from '@/components/features/budgets/BudgetAmounts';
import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import { BudgetRowLevel, getSpentRowStyle } from '@/pages/Budgets/components/BudgetsList/styles';

interface SpentRowProps {
  name: string;
  icon: string;
  color: string;
  spent: number;
  limit?: number | null;
  level?: BudgetRowLevel;
  action?: ReactNode;
}

const SpentRow = ({
  name,
  icon,
  color,
  spent,
  limit = null,
  level = 'top',
  action,
}: SpentRowProps) => (
  <Row alignItems="center" spacing={1.5} sx={getSpentRowStyle(level)}>
    <CategoryIconFrame icon={icon} color={color} size={level === 'sub' ? 'small' : 'medium'} />
    <Column flex={1} minWidth={0}>
      <Typography fontWeight={level === 'sub' ? 500 : 600}>{name}</Typography>
      <Typography component="span" variant="body2" color="text.secondary">
        <BudgetAmounts spent={spent} limit={limit} />
      </Typography>
    </Column>
    {action}
  </Row>
);

export default SpentRow;
