import { listSubsOf } from '@lyra/shared';
import { Collapse, Skeleton, Typography } from '@mui/material';
import { ConfirmDialog } from '@oreydelman/myui/dialogs';
import { Column } from '@oreydelman/myui/layout';
import { ErrorState } from '@oreydelman/myui/ui';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import GroupedCategorySelect from '@/components/features/categories/GroupedCategorySelect';
import { useBackStep } from '@/hooks/common/useBackStep';
import { useCategories } from '@/hooks/entities/useCategories';
import { useDeleteCategory } from '@/hooks/entities/useCategoryChanges';
import { useCategoryImpact } from '@/hooks/entities/useCategoryImpact';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import ChoiceList from '@/pages/Categories/components/dialogs/ChoiceList';
import { useCategoryErrorAlert } from '@/pages/Categories/useCategoryErrorAlert';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { CategoryDto } from '@/types/Category';

const OTHER_CATEGORY = 'other';

interface DeleteUmbrellaDialogProps {
  category: CategoryDto;
  closeDialog: () => void;
}

const DeleteUmbrellaDialog = ({ category, closeDialog }: DeleteUmbrellaDialogProps) => {
  const { t, i18n } = useTranslation('categories');
  const { categories, expenseCategories } = useCategories();
  const getCategoryName = useCategoryName();
  const { alertSuccess } = useSnackbar();
  const alertCategoryError = useCategoryErrorAlert();
  const { mutateAsync: deleteCategory } = useDeleteCategory();
  const { data: impact, error, refetch } = useCategoryImpact(category._id);

  // Kept from when the dialog opened, so the text stays put while the subs are being freed.
  const [subs] = useState(() => listSubsOf(categories, category._id));
  const [choice, setChoice] = useState(subs[0]?._id ?? OTHER_CATEGORY);
  const form = useForm({ defaultValues: { category: '' } });
  const otherCategoryId = form.watch('category');

  useBackStep(() => {
    closeDialog();

    return false;
  });

  const subIds = new Set(subs.map(({ _id }) => _id));
  const otherCategories = expenseCategories.filter(
    ({ _id }) => _id !== category._id && !subIds.has(_id)
  );
  const needsDestination = !!impact && impact.expenseCount + impact.recurringCount > 0;
  const destination = choice === OTHER_CATEGORY ? otherCategoryId : choice;
  const names = new Intl.ListFormat(i18n.language).format(subs.map(getCategoryName));
  const question = t('deleteDialog.whereTo', { count: impact?.expenseCount ?? 0 });

  const deleteUmbrella = async () => {
    await deleteCategory({
      categoryId: category._id,
      freeSubs: true,
      moveTo: needsDestination ? destination : undefined,
    });
    alertSuccess(t('messages.deleteSuccess'), {
      icon: category.icon,
      color: category.color,
      detail: getCategoryName(category),
    });
  };

  return (
    <ConfirmDialog
      isOpen
      closeDialog={closeDialog}
      title={t('deleteDialog.title', { name: getCategoryName(category) })}
      description={t('deleteDialog.subsStay', { count: subs.length, names })}
      confirmLabel={t(needsDestination ? 'deleteDialog.confirmAndMove' : 'deleteDialog.confirm')}
      isConfirmDisabled={!impact || (needsDestination && !destination)}
      onConfirm={deleteUmbrella}
      onError={alertCategoryError}
    >
      {error && <ErrorState message={t('deleteDialog.loadError')} onRetry={refetch} />}
      {!impact && !error && <Skeleton width="60%" />}
      {needsDestination && (
        <Column spacing={1}>
          <Typography variant="body2">{question}</Typography>
          <ChoiceList
            ariaLabel={question}
            choices={[
              ...subs.map(sub => ({ value: sub._id, label: getCategoryName(sub) })),
              ...(otherCategories.length > 0
                ? [{ value: OTHER_CATEGORY, label: t('deleteDialog.otherCategory') }]
                : []),
            ]}
            value={choice}
            onChange={setChoice}
          />
          <Collapse in={choice === OTHER_CATEGORY}>
            <FormProvider {...form}>
              <GroupedCategorySelect categories={otherCategories} />
            </FormProvider>
          </Collapse>
        </Column>
      )}
    </ConfirmDialog>
  );
};

export default DeleteUmbrellaDialog;
