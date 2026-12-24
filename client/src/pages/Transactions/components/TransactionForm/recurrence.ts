import { RECURRING_FREQUENCIES, RecurringFrequency, TransactionFormValues } from '@lyra/shared';

export const isFixedRecurrence = (
  recurrence: TransactionFormValues['recurrence']
): recurrence is RecurringFrequency =>
  (RECURRING_FREQUENCIES as readonly string[]).includes(recurrence);
