import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';

export const useIsRecurringBill = (templateId?: string) => {
  const { data: template, isLoading } = useFetch<{ kind?: string }>({
    url: API_ROUTES.RECURRING_TEMPLATE_BY_ID(templateId ?? ''),
    queryKey: [...queryKeys.recurringTemplates(), templateId],
    enabled: !!templateId,
  });

  return { isRecurringBill: template?.kind === 'bill', isLoading };
};
