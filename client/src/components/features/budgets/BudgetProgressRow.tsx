import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import BudgetAmounts from '@/components/features/budgets/BudgetAmounts';
import BudgetBar from '@/components/features/budgets/BudgetBar';
import BudgetChangeBadge from '@/components/features/budgets/BudgetChangeBadge';
import { BUDGET_ROW } from '@/components/features/budgets/styles';
import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { BudgetCategoryItem } from '@/utils/entities/budget';

interface BudgetProgressRowProps {
  budget: BudgetCategoryItem;
  usageChange?: number | null;
  actions?: ReactNode;
}

const BudgetProgressRow = ({ budget, usageChange = null, actions }: BudgetProgressRowProps) => (
  <Column spacing={0.5}>
    <ListRowLayout
      {...BUDGET_ROW}
      icon={<CategoryIconFrame color={budget.color} icon={budget.icon} />}
      title={budget.name}
      badge={usageChange !== null && <BudgetChangeBadge usageChange={usageChange} />}
      subtitle={<BudgetAmounts spent={budget.spent} limit={budget.limit} />}
    />
    <BudgetBar percent={budget.percent} label={budget.name} actions={actions} />
  </Column>
);

export default BudgetProgressRow;
