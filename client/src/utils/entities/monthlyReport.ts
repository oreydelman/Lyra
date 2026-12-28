import {
  CategorySummary,
  MonthlyReportSummary,
} from '@/hooks/monthlyReport/useMonthlyReportPopup';

export type NetStatus = 'deficit' | 'saved' | 'balanced' | 'empty';

export interface CategoryBudgetOverrun {
  overBy: number;
  budget: number;
}

export const getNetAmount = (summary: MonthlyReportSummary) =>
  summary.monthlyIncome - summary.monthlyExpenses;

// Decided from the net, not from savingsRate: the server reports 0% when there is no income,
// which would otherwise read as "saved 0%" for a month of pure spending.
export const getNetStatus = (summary: MonthlyReportSummary): NetStatus => {
  const net = getNetAmount(summary);

  if (net < 0) {
    return 'deficit';
  }

  if (net > 0) {
    return 'saved';
  }

  return summary.monthlyIncome === 0 ? 'empty' : 'balanced';
};

export const getSpendingSharePercent = (amount: number, totalExpenses: number) => {
  if (totalExpenses <= 0 || amount <= 0) {
    return 0;
  }

  return Math.max(1, Math.round((amount / totalExpenses) * 100));
};

export const getBarFillPercent = (amount: number, largestAmount: number) => {
  if (largestAmount <= 0) {
    return 0;
  }

  return Math.min(100, (amount / largestAmount) * 100);
};

export const getBudgetOverrun = (category: CategorySummary): CategoryBudgetOverrun | null => {
  const { budget, outsideBudget = 0 } = category;
  const amount = category.amount - outsideBudget;

  if (budget === null || budget <= 0 || amount <= budget) {
    return null;
  }

  return { overBy: amount - budget, budget };
};

export const getLargestCategoryAmount = (categories: CategorySummary[]) =>
  categories.reduce((largest, { amount }) => Math.max(largest, amount), 0);
