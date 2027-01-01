import BudgetRow from '@/pages/Budgets/components/BudgetsList/BudgetRow';
import { useBudgetsList } from '@/pages/Budgets/components/BudgetsList/BudgetsListContext';
import SpentRow from '@/pages/Budgets/components/BudgetsList/SpentRow';
import UnbudgetedRow from '@/pages/Budgets/components/BudgetsList/UnbudgetedRow';
import { UmbrellaSubItem } from '@/utils/entities/budget';

interface UmbrellaSubRowProps {
  sub: UmbrellaSubItem;
}

const UmbrellaSubRow = ({ sub }: UmbrellaSubRowProps) => {
  const { budgets } = useBudgetsList();
  const { id, name, icon, color, spent, limit, isGeneral } = sub;
  const look = { name, icon, color, spent, level: 'sub' as const };
  const budget = budgets.find(({ categoryId }) => categoryId === id);

  // The umbrella's own part never gets a budget, and one left from an earlier month stays as it was.
  if (isGeneral) {
    return <SpentRow {...look} limit={limit} />;
  }

  return budget ? (
    <BudgetRow {...look} budget={budget} />
  ) : (
    <UnbudgetedRow {...look} categoryId={id} />
  );
};

export default UmbrellaSubRow;
