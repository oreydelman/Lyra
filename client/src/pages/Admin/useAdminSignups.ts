import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { SignupReportDto } from '@/types/Admin';

export const useAdminSignups = () =>
  useFetch<SignupReportDto>({
    url: `${API_ROUTES.ADMIN}/signups`,
    queryKey: queryKeys.adminSignups(),
  });
