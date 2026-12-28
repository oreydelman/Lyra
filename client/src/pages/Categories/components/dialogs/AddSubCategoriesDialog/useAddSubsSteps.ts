import { zodResolver } from '@hookform/resolvers/zod';
import {
  AddSubCategoriesDTO,
  AddSubCategoriesSchema,
  CategoryImpact,
  isGeneralName,
  listSubsOf,
} from '@lyra/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCategories } from '@/hooks/entities/useCategories';
import { useAddSubCategories } from '@/hooks/entities/useCategoryChanges';
import { fetchCategoryImpact } from '@/hooks/entities/useCategoryImpact';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { useCategoryErrorAlert } from '@/pages/Categories/useCategoryErrorAlert';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { CategoryDto } from '@/types/Category';

export const SUBS_STEPS = ['names', 'budget', 'offer'] as const;
type SubsStep = (typeof SUBS_STEPS)[number];

interface AddSubsStepsOptions {
  category: CategoryDto;
  closeDialog: () => void;
}

export const useAddSubsSteps = ({ category, closeDialog }: AddSubsStepsOptions) => {
  const { t } = useTranslation('categories');
  const { categories } = useCategories();
  const getCategoryName = useCategoryName();
  const { alertSuccess } = useSnackbar();
  const alertCategoryError = useCategoryErrorAlert();
  const { mutateAsync: addSubCategories } = useAddSubCategories();
  const [step, setStep] = useState<SubsStep>('names');
  // Kept apart from the form, which forgets its rows once they are off the screen.
  const [checkedNames, setCheckedNames] = useState<AddSubCategoriesDTO>({ subs: [] });
  const [impact, setImpact] = useState<CategoryImpact>();
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<AddSubCategoriesDTO>({
    resolver: zodResolver(AddSubCategoriesSchema),
    defaultValues: { subs: [{ name: '', icon: category.icon }] },
    mode: 'onSubmit',
  });

  const markTakenNames = ({ subs }: AddSubCategoriesDTO) => {
    const existingNames = listSubsOf(categories, category._id).flatMap(sub => [
      sub.name,
      getCategoryName(sub),
    ]);

    const errors = subs.map(({ name }, index) => {
      if (isGeneralName(name)) {
        return 'messages.nameReserved';
      }

      const earlierNames = [...existingNames, ...subs.slice(0, index).map(sub => sub.name)];

      return earlierNames.includes(name) ? 'messages.nameTaken' : null;
    });

    errors.forEach((error, index) => {
      if (error) {
        form.setError(`subs.${index}.name`, { message: t(error) });
      }
    });

    return errors.some(Boolean);
  };

  const save = async (data: AddSubCategoriesDTO, currentImpact: CategoryImpact) => {
    await addSubCategories({ ...data, categoryId: category._id });
    alertSuccess(t('messages.subsAdded', { count: data.subs.length }));

    if (currentImpact.expenseCount > 0) {
      setStep('offer');
    } else {
      closeDialog();
    }
  };

  const runSaving = async (work: () => Promise<void>) => {
    setIsSaving(true);

    try {
      await work();
    } catch (error) {
      alertCategoryError(error);
    } finally {
      setIsSaving(false);
    }
  };

  const submitNames = form.handleSubmit(data => {
    if (markTakenNames(data)) {
      return;
    }

    return runSaving(async () => {
      const currentImpact = await fetchCategoryImpact(category._id);

      setImpact(currentImpact);
      setCheckedNames(data);

      if (currentImpact.budgets.length > 0) {
        setStep('budget');
      } else {
        await save(data, currentImpact);
      }
    });
  });

  const giveBudgetTo = (subIndex: number) =>
    runSaving(async () => {
      if (impact) {
        await save({ ...checkedNames, budgetTo: subIndex }, impact);
      }
    });

  const goBack = () => {
    if (isSaving) {
      return true;
    }

    if (step === 'budget') {
      setStep('names');

      return true;
    }

    closeDialog();

    return false;
  };

  return {
    step,
    form,
    subNames: checkedNames.subs.map(({ name }) => name),
    impact,
    isSaving,
    submitNames,
    giveBudgetTo,
    goBack,
  };
};
