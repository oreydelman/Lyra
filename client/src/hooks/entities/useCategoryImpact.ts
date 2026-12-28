import { CategoryImpact } from '@lyra/shared';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { fetchApi, useFetch } from '@/hooks/common/useFetch';

export const useCategoryImpact = (categoryId: string) =>
  useFetch<CategoryImpact>({
    url: API_ROUTES.CATEGORY_IMPACT(categoryId),
    queryKey: queryKeys.categoryImpact(categoryId),
    staleTime: 0,
  });

export const fetchCategoryImpact = async (categoryId: string) => {
  const { data } = await fetchApi<CategoryImpact>(API_ROUTES.CATEGORY_IMPACT(categoryId));

  return data;
};
