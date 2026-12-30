import type { Wrap, YearWrapResponse } from '@lyra/shared';
import { useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { fetchApi, useFetch } from '@/hooks/common/useFetch';
import { useAuth } from '@/providers/AuthProvider';

export const useYearWrap = (year: number, isNeeded: boolean) => {
  const { user } = useAuth();

  return useFetch<YearWrapResponse>({
    url: API_ROUTES.YEAR_WRAP,
    queryKey: queryKeys.yearWrap(year),
    enabled: !!user && isNeeded,
  });
};

/** Loads the wrap when someone asks for it, or takes the one that is already here. */
export const useLoadYearWrap = () => {
  const queryClient = useQueryClient();

  return async (year: number): Promise<Wrap> => {
    const { data } = await queryClient.ensureQueryData({
      queryKey: queryKeys.yearWrap(year),
      queryFn: () => fetchApi<YearWrapResponse>(API_ROUTES.YEAR_WRAP),
    });

    return data.wrap;
  };
};
