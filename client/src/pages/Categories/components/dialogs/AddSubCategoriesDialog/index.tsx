import { AppDialog } from '@oreydelman/myui/dialogs';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { SlideOnChange } from '@oreydelman/myui/ui';
import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCategoryName } from '@/hooks/entities/useCategoryName';
import BudgetStep from '@/pages/Categories/components/dialogs/AddSubCategoriesDialog/BudgetStep';
import NamesStep from '@/pages/Categories/components/dialogs/AddSubCategoriesDialog/NamesStep';
import OfferStep from '@/pages/Categories/components/dialogs/AddSubCategoriesDialog/OfferStep';
import {
  SUBS_STEPS,
  useAddSubsSteps,
} from '@/pages/Categories/components/dialogs/AddSubCategoriesDialog/useAddSubsSteps';
import { CategoryDto } from '@/types/Category';

interface AddSubCategoriesDialogProps {
  category: CategoryDto;
  closeDialog: () => void;
}

const AddSubCategoriesDialog = ({ category, closeDialog }: AddSubCategoriesDialogProps) => {
  const { t } = useTranslation('categories');
  const getCategoryName = useCategoryName();
  const { step, form, subNames, impact, isSaving, submitNames, giveBudgetTo, returnToNames } =
    useAddSubsSteps({ category, closeDialog });

  useBackLayer(step === 'budget', returnToNames);

  const name = getCategoryName(category);
  const titles = {
    names: t('subs.title', { name }),
    budget:
      subNames.length === 1
        ? t('subs.budgetTitleSingle', { name, sub: subNames[0] })
        : t('subs.budgetTitle', { name }),
    offer: t('subs.offerTitle'),
  };
  const title = titles[step];

  return (
    <AppDialog isOpen closeDialog={isSaving ? () => {} : closeDialog} title={title}>
      <SlideOnChange position={SUBS_STEPS.indexOf(step)}>
        {step === 'names' && (
          <FormProvider {...form}>
            <NamesStep
              title={title}
              category={category}
              isSaving={isSaving}
              onSubmit={submitNames}
              onCancel={closeDialog}
            />
          </FormProvider>
        )}
        {step === 'budget' && impact && (
          <BudgetStep
            title={title}
            budgets={impact.budgets}
            subNames={subNames}
            isSaving={isSaving}
            onConfirm={giveBudgetTo}
            onCancel={closeDialog}
          />
        )}
        {step === 'offer' && impact && (
          <OfferStep
            title={title}
            category={category}
            expenseCount={impact.expenseCount}
            onSkip={closeDialog}
          />
        )}
      </SlideOnChange>
    </AppDialog>
  );
};

export default AddSubCategoriesDialog;
