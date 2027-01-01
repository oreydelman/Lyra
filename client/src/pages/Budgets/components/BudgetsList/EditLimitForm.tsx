import { zodResolver } from '@hookform/resolvers/zod';
import { UpdateBudgetDTO, UpdateBudgetSchema } from '@lyra/shared';
import { Row } from '@oreydelman/myui/layout';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useUpdateBudget } from '@/hooks/entities/useBudgetMutations';
import LimitField from '@/pages/Budgets/components/BudgetsList/LimitField';
import SaveCancelButtons from '@/pages/Budgets/components/BudgetsList/SaveCancelButtons';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { BudgetDto } from '@/types/Budget';

interface EditLimitFormProps {
  budget: BudgetDto;
  label: string;
  closeForm: () => void;
}

const EditLimitForm = ({ budget, label, closeForm }: EditLimitFormProps) => {
  const { t } = useTranslation('budgets');
  const { alertError } = useSnackbar();
  const { mutate: updateBudget, isPending } = useUpdateBudget();
  const methods = useForm<UpdateBudgetDTO>({
    resolver: zodResolver(UpdateBudgetSchema),
    defaultValues: { limit: budget.limit },
  });

  const saveLimit = ({ limit }: UpdateBudgetDTO) =>
    updateBudget(
      { budgetId: budget._id, limit },
      { onSuccess: closeForm, onError: () => alertError(t('messages.budgetSaveFailed')) }
    );

  return (
    <FormProvider {...methods}>
      <form noValidate onSubmit={methods.handleSubmit(saveLimit)}>
        <Row alignItems="center">
          <LimitField label={label} cancel={closeForm} />
          <SaveCancelButtons isSaveDisabled={isPending} cancel={closeForm} />
        </Row>
      </form>
    </FormProvider>
  );
};

export default EditLimitForm;
