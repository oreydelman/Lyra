import { zodResolver } from '@hookform/resolvers/zod';
import { BudgetFormSchema } from '@lyra/shared';
import { BudgetFormValues } from '@lyra/shared';
import { type BaseDialogProps, FormDialog } from '@oreydelman/myui/dialogs';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCreateBudgetForMonths } from '@/hooks/entities/useBudgetMutations';
import BudgetForm from '@/pages/Budgets/components/BudgetForm';
import { useSelectedBudgetMonths } from '@/pages/Budgets/components/useSelectedBudgetMonths';
import { useSnackbar } from '@/providers/SnackbarProvider';

interface CreateBudgetDialogProps extends BaseDialogProps {
  categoryId?: string;
  year: number;
  month: number;
}

const CreateBudgetDialog = ({
  isOpen,
  closeDialog,
  categoryId = '',
  year,
  month,
}: CreateBudgetDialogProps) => {
  const { t } = useTranslation('budgets');
  const { alertSuccess, alertError } = useSnackbar();
  const createBudgetForMonths = useCreateBudgetForMonths();
  const currentMonth = month + 1;

  const methods = useForm<BudgetFormValues>({
    resolver: zodResolver(BudgetFormSchema),
    defaultValues: { category: categoryId, monthsMode: 'currentMonth', customMonths: [] },
    mode: 'all',
  });
  const selectedMonths = useSelectedBudgetMonths(methods.control, currentMonth);

  const createNewBudgets = async (data: BudgetFormValues) => {
    try {
      await createBudgetForMonths.mutateAsync({
        categoryId: data.category,
        year,
        months: selectedMonths,
        limit: data.limit,
      });
      alertSuccess(
        selectedMonths.length > 1
          ? t('messages.budgetSetForMonths', { number: selectedMonths.length })
          : t('messages.budgetCreated')
      );
    } catch {
      alertError(t('messages.budgetSaveFailed'));
    }
  };

  return (
    <FormProvider {...methods}>
      <FormDialog
        isOpen={isOpen}
        closeDialog={closeDialog}
        title={t('createBudget')}
        onSubmit={createNewBudgets}
        submitLabel={
          selectedMonths.length > 1
            ? t('months.saveForMonths', { number: selectedMonths.length })
            : undefined
        }
        isSubmitDisabled={selectedMonths.length === 0}
      >
        <BudgetForm showCategorySelect monthsTarget={{ year, currentMonth }} />
      </FormDialog>
    </FormProvider>
  );
};

export default CreateBudgetDialog;
