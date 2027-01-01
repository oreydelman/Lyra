import dayjs from 'dayjs';

import { useSortedBudgetCategories } from '@/hooks/business/useSortedBudgetCategories';
import { useSteadyOrder } from '@/hooks/common/useSteadyOrder';
import { useBudgets } from '@/hooks/entities/useBudgets';
import { useCategories } from '@/hooks/entities/useCategories';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { useTransactions } from '@/hooks/entities/useTransactions';
import { TransactionDto } from '@/types/Transaction';
import {
  calculateCategorySpent,
  computePreviousMonth,
  listUnbudgetedCategories,
} from '@/utils/entities/budget';
import { listBudgetInsights } from '@/utils/entities/budgetInsights';
import { groupBudgets } from '@/utils/entities/budgetUsage';

const findMonthProgress = (year: number, month: number) => {
  const today = dayjs();

  return today.year() === year && today.month() === month
    ? { day: today.date(), daysInMonth: today.daysInMonth() }
    : null;
};

const countByCategory = (transactions: TransactionDto[]) => {
  const counts = new Map<string, number>();

  transactions.forEach(({ category }) => {
    if (category) {
      counts.set(category._id, (counts.get(category._id) ?? 0) + 1);
    }
  });

  return counts;
};

// Everything the budgets page shows for one month. The month is 0-based.
export const useBudgetsOverview = (year: number, month: number) => {
  const getName = useCategoryName();
  const { categories } = useCategories();
  const { transactions } = useTransactions(year, month);
  const { budgets } = useBudgets(year, month);
  const previous = computePreviousMonth(year, month);
  const { transactions: previousTransactions } = useTransactions(previous.year, previous.month);

  const { budgeted, umbrellasWithoutBudget } = groupBudgets(
    useSortedBudgetCategories(categories, transactions, budgets)
  );
  const unbudgeted = listUnbudgetedCategories(
    categories,
    calculateCategorySpent(transactions),
    budgets
  );
  const progress = findMonthProgress(year, month);

  return {
    budgets,
    transactions,
    previousSpentMap: calculateCategorySpent(previousTransactions),
    budgeted: useSteadyOrder(budgeted),
    umbrellasWithoutBudget,
    unbudgeted,
    daysLeft: progress ? progress.daysInMonth - progress.day : 0,
    insights: listBudgetInsights({
      items: budgeted,
      unbudgeted,
      getName,
      transactionCounts: countByCategory(transactions),
      progress,
    }),
  };
};
