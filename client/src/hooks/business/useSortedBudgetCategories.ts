import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { BudgetDto } from '@/types/Budget';
import { CategoryDto } from '@/types/Category';
import { TransactionDto } from '@/types/Transaction';
import { buildBudgetList, calculateCategorySpent } from '@/utils/entities/budget';

export const useSortedBudgetCategories = (
  categories: CategoryDto[],
  transactions: TransactionDto[],
  budgets: BudgetDto[]
) => {
  const { t } = useTranslation('categories');
  const getCategoryName = useCategoryName();

  return useMemo(() => {
    if (!categories || !transactions || !budgets) return [];

    return buildBudgetList({
      categories,
      spentMap: calculateCategorySpent(transactions),
      budgets,
      getName: getCategoryName,
      generalName: t('general'),
    });
  }, [categories, transactions, budgets, getCategoryName, t]);
};
