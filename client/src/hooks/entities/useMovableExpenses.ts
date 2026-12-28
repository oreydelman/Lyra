import { MovableExpensePage } from '@lyra/shared';
import { useInfiniteQuery } from '@tanstack/react-query';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { fetchApi } from '@/hooks/common/useFetch';

export const useMovableExpenses = (categoryId: string) => {
  const query = useInfiniteQuery({
    queryKey: queryKeys.movableExpenses(categoryId),
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const { data } = await fetchApi<MovableExpensePage>(
        API_ROUTES.CATEGORY_EXPENSES(categoryId, pageParam)
      );

      return data;
    },
    getNextPageParam: (lastPage, pages) =>
      lastPage.hasMore ? pages.reduce((count, page) => count + page.expenses.length, 0) : undefined,
  });

  return {
    ...query,
    expenses: query.data?.pages.flatMap(page => page.expenses) ?? [],
  };
};
