import { zodResolver } from '@hookform/resolvers/zod';
import { BudgetFormSchema } from '@lyra/shared';
import { BudgetFormValues } from '@lyra/shared';
import { type BaseDialogProps, FormDialog } from '@oreydelman/myui/dialogs';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import BudgetForm from '@/pages/Budgets/components/BudgetForm';
import { useSaveNewBudget } from '@/pages/Budgets/components/useSaveNewBudget';
import { useSelectedBudgetMonths } from '@/pages/Budgets/components/useSelectedBudgetMonths';

interface CreateBudgetDialogProps extends BaseDialogProps {
  year: number;
  month: number;
}

const CreateBudgetDialog = ({ isOpen, closeDialog, year, month }: CreateBudgetDialogProps) => {
  const { t } = useTranslation('budgets');
  const currentMonth = month + 1;

  const methods = useForm<BudgetFormValues>({
    resolver: zodResolver(BudgetFormSchema),
    defaultValues: { category: '', monthsMode: 'currentMonth', customMonths: [] },
    mode: 'all',
  });
  const selectedMonths = useSelectedBudgetMonths(methods.control, currentMonth);
  const saveNewBudget = useSaveNewBudget({ year, months: selectedMonths });

  return (
    <FormProvider {...methods}>
      <FormDialog
        isOpen={isOpen}
        closeDialog={closeDialog}
        title={t('createBudget')}
        onSubmit={saveNewBudget}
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
