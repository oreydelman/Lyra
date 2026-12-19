import { ScrollableColumn } from '@oreydelman/myui/layout';

import BudgetProgressRow from '@/components/features/budgets/BudgetProgressRow';
import { BudgetCategoryItem } from '@/utils/entities/budget';

interface BudgetListProps {
  budgets: BudgetCategoryItem[];
}

const BudgetList = ({ budgets }: BudgetListProps) => (
  <ScrollableColumn spacing={2} flex={1} minHeight={0}>
    {budgets.map(budget => (
      <BudgetProgressRow key={budget.id} budget={budget} />
    ))}
  </ScrollableColumn>
);

export default BudgetList;
