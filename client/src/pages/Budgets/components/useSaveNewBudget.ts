import { BudgetFormValues } from '@lyra/shared';
import { useTranslation } from 'react-i18next';

import { useCreateBudgetForMonths } from '@/hooks/entities/useBudgetMutations';
import { useSnackbar } from '@/providers/SnackbarProvider';

interface SaveNewBudgetOptions {
  year: number;
  // 1-based, matching the API.
  months: number[];
  onSaved?: () => void;
}

export const useSaveNewBudget = ({ year, months, onSaved }: SaveNewBudgetOptions) => {
  const { t } = useTranslation('budgets');
  const { alertSuccess, alertError } = useSnackbar();
  const { mutateAsync: createBudgetForMonths } = useCreateBudgetForMonths();

  return async ({ category, limit }: BudgetFormValues) => {
    try {
      await createBudgetForMonths({ categoryId: category, year, months, limit });
      onSaved?.();
      alertSuccess(
        months.length > 1
          ? t('messages.budgetSetForMonths', { number: months.length })
          : t('messages.budgetCreated')
      );
    } catch {
      alertError(t('messages.budgetSaveFailed'));
    }
  };
};
