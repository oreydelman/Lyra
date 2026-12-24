import { TransactionFormValues } from '@lyra/shared';
import { useEffect, useRef } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { useCategories } from '@/hooks/entities/useCategories';

// An amount that changes every time is what makes a fixed expense a bill, so the checkbox and the
// "which kind" question write to the same field.
export const useAmountVaries = () => {
  const { control, setValue } = useFormContext<TransactionFormValues>();
  const { categories } = useCategories();
  const [type, categoryId, kind] = useWatch({ control, name: ['type', 'category', 'kind'] });
  const wasSetByCheckbox = useRef(false);

  const category = categories.find(({ _id }) => _id === categoryId);
  const isOffered = type === 'Expense' && category?.key === 'utilities';
  const isOn = type === 'Expense' && kind === 'bill';

  const toggle = () => {
    wasSetByCheckbox.current = !isOn;
    setValue('kind', isOn ? undefined : 'bill', { shouldDirty: true });
  };

  useEffect(() => {
    if (!isOffered && wasSetByCheckbox.current) {
      wasSetByCheckbox.current = false;
      setValue('kind', undefined, { shouldDirty: true });
    }
  }, [isOffered]);

  return { isOffered, isOn, toggle };
};
