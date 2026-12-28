import BudgetProgressRow from '@/components/features/budgets/BudgetProgressRow';
import { useSortedBudgetCategories } from '@/hooks/business/useSortedBudgetCategories';
import { useBudgets } from '@/hooks/entities/useBudgets';
import { useCategories } from '@/hooks/entities/useCategories';
import { useTransactions } from '@/hooks/entities/useTransactions';
import BudgetList from '@/pages/Overview/BudgetsOverview/BudgetList';
import BudgetsCard from '@/pages/Overview/BudgetsOverview/BudgetsCard';
import BudgetsOverviewSkeleton from '@/pages/Overview/BudgetsOverview/BudgetsOverviewSkeleton';
import NoBudgetsEmptyCTA from '@/pages/Overview/BudgetsOverview/NoBudgetsEmptyCTA';
import OverviewUmbrellaRow from '@/pages/Overview/BudgetsOverview/OverviewUmbrellaRow';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';
import { countBudgetRows, isUmbrellaItem } from '@/utils/entities/budget';

const BudgetsOverview = () => {
  const { year, month } = useOverviewFilters();
  const { categories, isLoading: isLoadingCategories } = useCategories();
  const { transactions, isLoading: isLoadingTransactions } = useTransactions(year, month);
  const { budgets, isLoading: isLoadingBudgets } = useBudgets(year, month);

  const isLoading = isLoadingCategories || isLoadingTransactions || isLoadingBudgets;

  const sortedBudgets = useSortedBudgetCategories(categories, transactions, budgets);

  if (isLoading) {
    return <BudgetsOverviewSkeleton rowCount={countBudgetRows(categories, budgets)} />;
  }

  return (
    <BudgetsCard>
      {sortedBudgets.length === 0 ? (
        <NoBudgetsEmptyCTA />
      ) : (
        <BudgetList>
          {sortedBudgets.map(item =>
            isUmbrellaItem(item) ? (
              <OverviewUmbrellaRow key={item.id} umbrella={item} />
            ) : (
              <BudgetProgressRow key={item.id} budget={item} />
            )
          )}
        </BudgetList>
      )}
    </BudgetsCard>
  );
};

export default BudgetsOverview;
