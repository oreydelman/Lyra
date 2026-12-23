import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { FailureReportDto } from '@/types/Admin';

export const useAdminFailures = () => {
  const { data, isLoading, isError, refetch } = useFetch<FailureReportDto>({
    url: `${API_ROUTES.ADMIN}/failures`,
    queryKey: queryKeys.adminFailures(),
    refetchInterval: 60_000,
  });

  return { data, isLoading, isError, refetch };
};
