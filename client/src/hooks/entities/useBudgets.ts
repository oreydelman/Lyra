import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { BudgetDto } from '@/types/Budget';

export const useYearBudgets = (year: number) => {
  const query = useFetch<BudgetDto[]>({
    url: `${API_ROUTES.BUDGETS}?year=${year}`,
    queryKey: queryKeys.budgets(year),
  });

  return {
    ...query,
    budgets: query.data ?? [],
  };
};

export const getBudgetsRequest = (year: number, month: number, categoryId?: string) => {
  const params = new URLSearchParams();

  if (year !== undefined) {
    params.append('year', year.toString());
  }

  if (month !== undefined) {
    params.append('month', (month + 1).toString());
  }

  if (categoryId) {
    params.append('categoryId', categoryId);
  }

  return {
    url: `${API_ROUTES.BUDGETS}?${params.toString()}`,
    queryKey: queryKeys.budgets(year, month + 1, categoryId),
  };
};

export const useBudgets = (year: number, month: number, categoryId?: string) => {
  const query = useFetch<BudgetDto[]>({
    ...getBudgetsRequest(year, month, categoryId),
    enabled: year !== undefined && month !== undefined,
  });

  return {
    ...query,
    budgets: query.data ?? [],
  };
};
