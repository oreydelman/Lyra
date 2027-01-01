import EntityError from '@/components/entities/EntityError';
import { useBudgets } from '@/hooks/entities/useBudgets';
import { useCategories } from '@/hooks/entities/useCategories';
import { useTransactions } from '@/hooks/entities/useTransactions';
import BudgetsEmptyState from '@/pages/Budgets/components/BudgetsEmptyState';
import BudgetsSkeleton from '@/pages/Budgets/components/BudgetsSkeleton';
import BudgetsView from '@/pages/Budgets/components/BudgetsView';
import { BudgetDto } from '@/types/Budget';

interface BudgetsPageContentProps {
  year: number;
  month: number;
  openCreateDialog: () => void;
  removeBudget: (budget: BudgetDto, name: string) => void;
}

const BudgetsPageContent = ({
  year,
  month,
  openCreateDialog,
  removeBudget,
}: BudgetsPageContentProps) => {
  const { isLoading: isCategoriesLoading, error, refetch } = useCategories();
  const { isLoading: isTransactionsLoading } = useTransactions(year, month);
  const { budgets, isLoading: isBudgetsLoading } = useBudgets(year, month);

  const isLoading = isCategoriesLoading || isTransactionsLoading || isBudgetsLoading;

  if (error) {
    return <EntityError entityName={'categories'} refetch={refetch} />;
  }

  if (isLoading) {
    return <BudgetsSkeleton />;
  }

  if (!budgets.length) {
    return <BudgetsEmptyState onCreateBudget={openCreateDialog} />;
  }

  return (
    <BudgetsView
      key={`${year}-${month}`}
      year={year}
      month={month}
      openCreateDialog={openCreateDialog}
      removeBudget={removeBudget}
    />
  );
};

export default BudgetsPageContent;
