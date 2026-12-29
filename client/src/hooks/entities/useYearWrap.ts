import type { YearWrapResponse } from '@lyra/shared';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { useAuth } from '@/providers/AuthProvider';

export const useYearWrap = (year: number, isNeeded: boolean) => {
  const { user } = useAuth();

  return useFetch<YearWrapResponse>({
    url: API_ROUTES.YEAR_WRAP,
    queryKey: queryKeys.yearWrap(year),
    enabled: !!user && isNeeded,
  });
};
