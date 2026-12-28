import { BudgetFormValues } from '@lyra/shared';
import { type BaseDialogProps, FormDialog } from '@oreydelman/myui/dialogs';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useUpdateBudget } from '@/hooks/entities/useBudgetMutations';
import { useCategoryPath } from '@/hooks/entities/useCategoryPath';
import BudgetForm from '@/pages/Budgets/components/BudgetForm';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { BudgetDto } from '@/types/Budget';
import { CategoryDto } from '@/types/Category';

interface EditBudgetDialogProps extends BaseDialogProps {
  category: CategoryDto;
  budget: BudgetDto;
}

const EditBudgetDialog = ({ isOpen, closeDialog, category, budget }: EditBudgetDialogProps) => {
  const { t } = useTranslation('budgets');
  const { alertSuccess, alertError } = useSnackbar();
  const updateBudget = useUpdateBudget();
  const getCategoryPath = useCategoryPath();

  const methods = useForm<BudgetFormValues>({
    defaultValues: {
      category: category._id,
      limit: budget.limit,
    },
    mode: 'all',
  });

  const update = async (data: BudgetFormValues) => {
    try {
      await updateBudget.mutateAsync({ budgetId: budget._id, limit: data.limit });
      alertSuccess(t('messages.budgetUpdated'));
    } catch {
      alertError(t('messages.budgetSaveFailed'));
    }
  };

  return (
    <FormProvider {...methods}>
      <FormDialog
        isOpen={isOpen}
        closeDialog={closeDialog}
        title={`${t('dialog.editTitle')} - ${getCategoryPath(category)}`}
        onSubmit={update}
        isUpdateForm
      >
        <BudgetForm />
      </FormDialog>
    </FormProvider>
  );
};

export default EditBudgetDialog;
