import { StorageUsageDto } from '@lyra/shared';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';

export const useStorageUsage = () =>
  useFetch<StorageUsageDto>({
    url: API_ROUTES.USERS_STORAGE,
    queryKey: queryKeys.storageUsage(),
  });
