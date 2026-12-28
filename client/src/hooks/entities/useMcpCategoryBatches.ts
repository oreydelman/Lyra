import { useInfiniteQuery } from '@tanstack/react-query';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse, fetchApi } from '@/hooks/common/useFetch';
import { useApiMutation } from '@/hooks/useApiMutation';
import { McpCategoryBatch, McpCategoryBatchPage } from '@/types/McpCategoryBatch';

export const useMcpCategoryBatches = () => {
  const query = useInfiniteQuery({
    queryKey: queryKeys.mcpCategoryBatches(),
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const { data } = await fetchApi<McpCategoryBatchPage>(
        API_ROUTES.MCP.CATEGORY_BATCHES(pageParam)
      );

      return data;
    },
    getNextPageParam: (lastPage, pages) =>
      lastPage.hasMore ? pages.reduce((count, page) => count + page.batches.length, 0) : undefined,
  });

  // A change saved while someone reads the list moves everything one place, so a row can repeat.
  const batchesById = new Map(
    query.data?.pages.flatMap(page => page.batches).map(batch => [batch.id, batch])
  );

  return { ...query, batches: [...batchesById.values()] };
};

export const useUndoMcpCategoryBatch = () =>
  useApiMutation<ApiResponse<McpCategoryBatch>, { batchId: string }>({
    method: 'post',
    buildUrl: ({ batchId }) => API_ROUTES.MCP.CATEGORY_BATCH_UNDO(batchId),
    queryKeysToInvalidate: [
      queryKeys.mcpCategoryBatches(),
      queryKeys.categories(),
      queryKeys.allTransactions(),
      queryKeys.allBudgets(),
      queryKeys.recurringTemplates(),
    ],
  });
