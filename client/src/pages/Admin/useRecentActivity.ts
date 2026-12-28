import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';

import api from '@/api/axios';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { RecentActivityPageDto } from '@/types/Admin';

import { addSignups } from './addSignups';
import { groupActivity } from './groupActivity';
import { useAdminUsers } from './useAdminUsers';

// Large enough that a burst usually arrives whole, so its grouped counts are complete.
const PAGE_SIZE = 100;

export const useRecentActivity = () => {
  const queryClient = useQueryClient();
  const { data: users, isLoading: isLoadingUsers } = useAdminUsers();

  useEffect(
    () => () => {
      queryClient.removeQueries({ queryKey: queryKeys.adminRecentActivity() });
    },
    [queryClient]
  );

  const query = useInfiniteQuery<RecentActivityPageDto, Error>({
    queryKey: queryKeys.adminRecentActivity(),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const url = API_ROUTES.ADMIN_RECENT_ACTIVITY(pageParam as string | undefined, PAGE_SIZE);
      const { data: apiResponse } = await api.get<ApiResponse<RecentActivityPageDto>>(url);

      if (!apiResponse.success) {
        throw new Error(apiResponse.error || 'Request failed');
      }

      return apiResponse.data;
    },
    getNextPageParam: lastPage => lastPage.nextCursor ?? undefined,
  });

  const { data, hasNextPage } = query;

  const groups = useMemo(() => {
    const items = data?.pages.flatMap(page => page.items) ?? [];

    return groupActivity(addSignups(items, users ?? [], hasNextPage));
  }, [data, users, hasNextPage]);

  return {
    groups,
    isLoading: query.isLoading || isLoadingUsers,
    isError: query.isError,
    hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
    refetch: query.refetch,
  };
};
