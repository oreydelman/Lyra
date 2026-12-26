import BudgetProgressRowSkeleton from '@/components/features/budgets/BudgetProgressRowSkeleton';
import BudgetList from '@/pages/Overview/BudgetsOverview/BudgetList';
import BudgetsCard from '@/pages/Overview/BudgetsOverview/BudgetsCard';

const DEFAULT_ROW_COUNT = 4;

// Budgets usually arrive before the transactions, so the number of rows is often already known.
const BudgetsOverviewSkeleton = ({ rowCount }: { rowCount?: number }) => (
  <BudgetsCard>
    <BudgetList>
      {Array.from({ length: rowCount || DEFAULT_ROW_COUNT }, (_, index) => (
        <BudgetProgressRowSkeleton key={index} />
      ))}
    </BudgetList>
  </BudgetsCard>
);

export default BudgetsOverviewSkeleton;
