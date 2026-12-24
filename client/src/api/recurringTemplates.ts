import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { TransactionDto } from '@/types/Transaction';

import api from './axios';

export const saveOccurrence = async (templateId: string, occurrenceDate: string) => {
  const response = await api.post<ApiResponse<TransactionDto>>(
    API_ROUTES.RECURRING_TEMPLATES_MATERIALIZE(templateId),
    { occurrenceDate }
  );

  return response.data.data;
};
