import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateBudgetForMonths, useDeleteBudget } from '@/hooks/entities/useBudgetMutations';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { BudgetDto } from '@/types/Budget';

interface RemovedBudget {
  budget: BudgetDto;
  name: string;
}

export const useRemovableBudgets = () => {
  const { t } = useTranslation('budgets');
  const { alertError } = useSnackbar();
  const { mutate: deleteBudget } = useDeleteBudget();
  const { mutate: createBudgetForMonths } = useCreateBudgetForMonths();
  const [removed, setRemoved] = useState<RemovedBudget | null>(null);

  const removeBudget = (budget: BudgetDto, name: string) =>
    deleteBudget(
      { budgetId: budget._id, year: budget.year },
      {
        onSuccess: () => setRemoved({ budget, name }),
        onError: () => alertError(t('messages.budgetDeleteFailed')),
      }
    );

  const forgetRemoved = () => setRemoved(null);

  const restoreBudget = () => {
    if (!removed) {
      return;
    }

    const { categoryId, year, month, limit } = removed.budget;

    createBudgetForMonths(
      { categoryId, year, months: [month + 1], limit },
      { onError: () => alertError(t('messages.budgetSaveFailed')) }
    );
    forgetRemoved();
  };

  return { removed, removeBudget, restoreBudget, forgetRemoved };
};
