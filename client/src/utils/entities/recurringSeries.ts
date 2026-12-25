import { TransactionFormSchema, TransactionFormValues } from '@lyra/shared';
import dayjs from 'dayjs';

import { RecurringTemplateDto } from '@/types/RecurringTemplate';
import { mapToUpdatePayload } from '@/utils/entities/transaction';

export const getSeriesEndDay = (template?: RecurringTemplateDto): string | undefined =>
  template?.endDate?.slice(0, 10);

export const canShowSeriesEnd = (
  template?: RecurringTemplateDto
): template is RecurringTemplateDto =>
  !!template && template.isActive && !template.installmentCount;

export const isEndBeforePayment = ({ date, endDate }: TransactionFormValues): boolean =>
  !!date && !!endDate && !dayjs(endDate).isAfter(dayjs(date), 'day');

// The starting values go through the same cleanup as the submitted ones before they are compared.
export const hasSamePaymentDetails = (
  submitted: TransactionFormValues,
  initial: TransactionFormValues
): boolean => {
  const parsed = TransactionFormSchema.safeParse(initial);

  return (
    parsed.success &&
    JSON.stringify(mapToUpdatePayload(submitted)) ===
      JSON.stringify(mapToUpdatePayload(parsed.data))
  );
};
