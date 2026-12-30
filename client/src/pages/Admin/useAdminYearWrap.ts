import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { YearWrapReportDto } from '@/types/Admin';

export const useAdminYearWrap = () =>
  useFetch<YearWrapReportDto>({
    url: `${API_ROUTES.ADMIN}/year-wrap`,
    queryKey: queryKeys.adminYearWrap(),
  });
