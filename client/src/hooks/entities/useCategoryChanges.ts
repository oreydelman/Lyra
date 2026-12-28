import { AddSubCategoriesDTO, MoveCategoryDTO, MoveExpensesDTO, ReplaceCategoryDTO } from '@lyra/shared';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { useApiMutation } from '@/hooks/useApiMutation';
import { CategoryDto } from '@/types/Category';

// Everything that shows a category's name, its spending or its budget.
const AFFECTED_QUERIES = [
  queryKeys.categories(),
  queryKeys.allTransactions(),
  queryKeys.allBudgets(),
  queryKeys.recurringTemplates(),
];

type ForCategory<T> = T & { categoryId: string };

export const useAddSubCategories = () =>
  useApiMutation<ApiResponse<CategoryDto[]>, ForCategory<AddSubCategoriesDTO>>({
    method: 'post',
    buildUrl: ({ categoryId }) => API_ROUTES.CATEGORY_SUBS(categoryId),
    queryKeysToInvalidate: AFFECTED_QUERIES,
  });

export const useMoveCategory = () =>
  useApiMutation<ApiResponse<CategoryDto>, ForCategory<MoveCategoryDTO>>({
    method: 'put',
    buildUrl: ({ categoryId }) => API_ROUTES.CATEGORY_PARENT(categoryId),
    queryKeysToInvalidate: AFFECTED_QUERIES,
  });

export const useDeleteCategory = () =>
  useApiMutation<void, ForCategory<{ moveTo?: string; freeSubs?: boolean }>>({
    method: 'delete',
    buildUrl: ({ categoryId, moveTo, freeSubs }) =>
      API_ROUTES.CATEGORY_BY_ID(categoryId, {
        ...(moveTo && { moveTo }),
        ...(freeSubs && { freeSubs: 'true' }),
      }),
    queryKeysToInvalidate: AFFECTED_QUERIES,
  });

export const useReplaceCategory = () =>
  useApiMutation<ApiResponse<CategoryDto>, ForCategory<ReplaceCategoryDTO>>({
    method: 'post',
    buildUrl: ({ categoryId }) => API_ROUTES.CATEGORY_REPLACE(categoryId),
    queryKeysToInvalidate: AFFECTED_QUERIES,
  });

export const useMoveExpenses = () =>
  useApiMutation<ApiResponse<{ movedCount: number }>, ForCategory<MoveExpensesDTO>>({
    method: 'post',
    buildUrl: ({ categoryId }) => API_ROUTES.CATEGORY_EXPENSES_MOVE(categoryId),
    queryKeysToInvalidate: AFFECTED_QUERIES,
  });
