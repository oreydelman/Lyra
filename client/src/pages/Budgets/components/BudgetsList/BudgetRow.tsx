import { Column } from '@oreydelman/myui/layout';

import FoldAway from '@/components/shared/ui/FoldAway';
import BudgetRowDetails from '@/pages/Budgets/components/BudgetsList/BudgetRowDetails';
import BudgetRowSummary from '@/pages/Budgets/components/BudgetsList/BudgetRowSummary';
import { useBudgetsList } from '@/pages/Budgets/components/BudgetsList/BudgetsListContext';
import { BudgetRowLevel } from '@/pages/Budgets/components/BudgetsList/styles';
import { BudgetDto } from '@/types/Budget';

interface BudgetRowProps {
  name: string;
  icon: string;
  color: string;
  spent: number;
  budget: BudgetDto;
  level?: BudgetRowLevel;
}

const BudgetRow = ({ name, icon, color, spent, budget, level = 'top' }: BudgetRowProps) => {
  const { openIds, toggle } = useBudgetsList();
  const isOpen = openIds.has(budget.categoryId);

  return (
    <Column id={`budget-${budget.categoryId}`}>
      <BudgetRowSummary
        name={name}
        icon={icon}
        color={color}
        spent={spent}
        limit={budget.limit}
        level={level}
        isOpen={isOpen}
        toggle={() => toggle(budget.categoryId)}
      />
      <FoldAway
        items={
          isOpen
            ? [
                {
                  key: 'details',
                  content: <BudgetRowDetails name={name} budget={budget} level={level} />,
                },
              ]
            : []
        }
      />
    </Column>
  );
};

export default BudgetRow;
