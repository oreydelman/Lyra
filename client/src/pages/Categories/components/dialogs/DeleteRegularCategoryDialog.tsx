import { zodResolver } from '@hookform/resolvers/zod';
import { CategoryImpact, ReplaceCategorySchema } from '@lyra/shared';
import { Skeleton, Typography } from '@mui/material';
import { ConfirmDialog } from '@oreydelman/myui/dialogs';
import { ErrorState } from '@oreydelman/myui/ui';
import { useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { useBackStep } from '@/hooks/common/useBackStep';
import { useBudgetFromNowText } from '@/hooks/entities/useBudgetFromNowText';
import { useCategories } from '@/hooks/entities/useCategories';
import { useDeleteCategory, useReplaceCategory } from '@/hooks/entities/useCategoryChanges';
import { useCategoryImpact } from '@/hooks/entities/useCategoryImpact';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import CategoryDestinationFields, {
  CategoryDestination,
} from '@/pages/Categories/components/dialogs/CategoryDestinationFields';
import { useCategoryErrorAlert } from '@/pages/Categories/useCategoryErrorAlert';
import { extractApiErrorCode } from '@/pages/Goals/components/dialogs/goalDialogShared';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { CategoryDto } from '@/types/Category';

const DestinationSchema = ReplaceCategorySchema.extend({ category: z.string() });

interface DeleteRegularCategoryDialogProps {
  category: CategoryDto;
  closeDialog: () => void;
}

const DeleteRegularCategoryDialog = ({
  category,
  closeDialog,
}: DeleteRegularCategoryDialogProps) => {
  const { t, i18n } = useTranslation('categories');
  const { categories } = useCategories();
  const getCategoryName = useCategoryName();
  const describeBudgets = useBudgetFromNowText();
  const { alertSuccess } = useSnackbar();
  const alertCategoryError = useCategoryErrorAlert();
  const { mutateAsync: deleteCategory } = useDeleteCategory();
  const { mutateAsync: replaceCategory } = useReplaceCategory();
  const { data: impact, error, refetch } = useCategoryImpact(category._id);

  const existingCategories = categories.filter(
    ({ _id, type }) => type === category.type && _id !== category._id
  );
  const [destination, setDestination] = useState<CategoryDestination>(
    existingCategories.length > 0 ? 'existing' : 'new'
  );
  const form = useForm<z.infer<typeof DestinationSchema>>({
    resolver: zodResolver(DestinationSchema),
    defaultValues: { category: '', name: '', icon: category.icon, color: category.color },
    mode: 'onChange',
  });
  const [existingId, newName] = useWatch({ control: form.control, name: ['category', 'name'] });

  useBackStep(() => {
    closeDialog();

    return false;
  });

  const needsDestination = !!impact && impact.expenseCount + impact.recurringCount > 0;
  const isReplacing = needsDestination && destination === 'new';
  const isDestinationReady =
    destination === 'existing'
      ? !!existingId
      : ReplaceCategorySchema.shape.name.safeParse(newName).success;

  const describeContent = ({ expenseCount, recurringCount }: CategoryImpact) => {
    if (!needsDestination) {
      return t(category.type === 'Income' ? 'deleteDialog.emptyIncome' : 'deleteDialog.empty');
    }

    const contents = [
      expenseCount > 0 && t(`deleteDialog.transactions.${category.type}`, { count: expenseCount }),
      recurringCount > 0 && t(`deleteDialog.recurring.${category.type}`, { count: recurringCount }),
    ].filter(content => content !== false);

    return t('deleteDialog.holds', { what: new Intl.ListFormat(i18n.language).format(contents) });
  };

  const alertDeleted = (count: number, name: string) =>
    alertSuccess(
      count > 0
        ? t(`messages.deletedAndMoved.${category.type}`, { count, name })
        : t('messages.deleteSuccess'),
      {
        icon: category.icon,
        color: category.color,
        detail: count > 0 ? undefined : getCategoryName(category),
      }
    );

  const deleteIntoNew = async ({ expenseCount }: CategoryImpact) => {
    const { name, icon, color } = form.getValues();
    const { data: created } = await replaceCategory({
      categoryId: category._id,
      name,
      icon,
      color,
    });
    alertDeleted(expenseCount, created.name);
  };

  const deleteIntoExisting = async ({ expenseCount }: CategoryImpact) => {
    const receiver = existingCategories.find(({ _id }) => _id === existingId);
    await deleteCategory({
      categoryId: category._id,
      moveTo: needsDestination ? existingId : undefined,
    });
    alertDeleted(expenseCount, receiver ? getCategoryName(receiver) : '');
  };

  const showDeleteError = (deleteError: unknown) => {
    if (isReplacing && extractApiErrorCode(deleteError) === 'CATEGORY_NAME_TAKEN') {
      form.setError('name', { message: t('messages.duplicateName') });

      return;
    }

    alertCategoryError(deleteError);
    void refetch();
  };

  const budgetText =
    impact &&
    impact.budgets.length > 0 &&
    `${t(isReplacing ? 'deleteDialog.budgetMoves' : 'deleteDialog.budgetGone')} ${describeBudgets(impact.budgets)}`;

  return (
    <ConfirmDialog
      isOpen
      closeDialog={closeDialog}
      title={t('deleteDialog.title', { name: getCategoryName(category) })}
      description={!error && (impact ? describeContent(impact) : <Skeleton width="80%" />)}
      confirmLabel={t(needsDestination ? 'deleteDialog.confirmAndMove' : 'deleteDialog.confirm')}
      isConfirmDisabled={!impact || (needsDestination && !isDestinationReady)}
      onConfirm={() => impact && (isReplacing ? deleteIntoNew(impact) : deleteIntoExisting(impact))}
      onError={showDeleteError}
    >
      {error && <ErrorState message={t('deleteDialog.loadError')} onRetry={refetch} />}
      {needsDestination && (
        <FormProvider {...form}>
          <CategoryDestinationFields
            destination={destination}
            chooseDestination={setDestination}
            existingCategories={existingCategories}
          />
        </FormProvider>
      )}
      {budgetText && (
        <Typography variant="body2" color="text.secondary">
          {budgetText}
        </Typography>
      )}
    </ConfirmDialog>
  );
};

export default DeleteRegularCategoryDialog;
