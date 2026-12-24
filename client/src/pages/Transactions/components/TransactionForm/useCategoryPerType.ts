import { TransactionFormValues, TransactionType } from '@lyra/shared';
import { useEffect, useRef } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { useCategories } from '@/hooks/entities/useCategories';

// Lives in the form root: the category picker unmounts for transfers and would forget.
export const useCategoryPerType = (entryNumber: number) => {
  const { control, getValues, setValue } = useFormContext<TransactionFormValues>();
  const { categories } = useCategories();
  const transactionType = useWatch({ control, name: 'type' });
  const previousType = useRef(transactionType);
  const chosenCategories = useRef<Partial<Record<TransactionType, string>>>({});

  const fitsType = (categoryId: string, type: TransactionType) => {
    const categoryType = categories.find(category => category._id === categoryId)?.type;

    return categoryType === type || categoryType === 'Savings';
  };

  useEffect(() => {
    chosenCategories.current = {};
  }, [entryNumber]);

  useEffect(() => {
    if (previousType.current === transactionType) {
      return;
    }

    const currentCategory = getValues('category') ?? '';

    chosenCategories.current[previousType.current] = currentCategory;
    previousType.current = transactionType;

    if (transactionType === 'Transfer') {
      return;
    }

    const fallback = fitsType(currentCategory, transactionType) ? currentCategory : '';

    setValue('category', chosenCategories.current[transactionType] || fallback, {
      shouldDirty: true,
    });
  }, [transactionType]);
};
