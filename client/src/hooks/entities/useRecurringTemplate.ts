import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { RecurringTemplateDto } from '@/types/RecurringTemplate';

export const useRecurringTemplate = (templateId?: string) => {
  const { data: template, isLoading } = useFetch<RecurringTemplateDto>({
    url: API_ROUTES.RECURRING_TEMPLATE_BY_ID(templateId ?? ''),
    queryKey: [...queryKeys.recurringTemplates(), templateId],
    enabled: !!templateId,
  });

  return { template, isLoading };
};
