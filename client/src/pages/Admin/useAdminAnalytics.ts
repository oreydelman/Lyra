import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { AnalyticsOverviewDto } from '@/types/Admin';

export const useAdminAnalytics = () =>
  useFetch<AnalyticsOverviewDto>({
    url: `${API_ROUTES.ADMIN}/analytics`,
    queryKey: queryKeys.adminAnalytics(),
    refetchInterval: 60_000,
  });
