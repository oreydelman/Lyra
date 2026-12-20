import { ReconcileStatus } from '@lyra/shared';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';

export const useReconcileStatus = (accountId: string) =>
  useFetch<ReconcileStatus>({
    url: API_ROUTES.RECONCILE(accountId),
    queryKey: queryKeys.reconcileStatus(accountId),
    staleTime: 0,
  });
