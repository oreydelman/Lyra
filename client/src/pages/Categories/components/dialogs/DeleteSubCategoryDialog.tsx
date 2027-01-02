import { CategoryImpact } from '@lyra/shared';
import { Skeleton } from '@mui/material';
import { ConfirmDialog } from '@oreydelman/myui/dialogs';
import { ErrorState } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { useBackStep } from '@/hooks/common/useBackStep';
import { useBudgetFromNowText } from '@/hooks/entities/useBudgetFromNowText';
import { useCategories } from '@/hooks/entities/useCategories';
import { useDeleteCategory } from '@/hooks/entities/useCategoryChanges';
import { useCategoryImpact } from '@/hooks/entities/useCategoryImpact';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { useCategoryErrorAlert } from '@/pages/Categories/useCategoryErrorAlert';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { CategoryDto } from '@/types/Category';

interface DeleteSubCategoryDialogProps {
  category: CategoryDto;
  closeDialog: () => void;
}

const DeleteSubCategoryDialog = ({ category, closeDialog }: DeleteSubCategoryDialogProps) => {
  const { t } = useTranslation('categories');
  const { categories } = useCategories();
  const getCategoryName = useCategoryName();
  const describeBudgets = useBudgetFromNowText();
  const { alertSuccess } = useSnackbar();
  const alertCategoryError = useCategoryErrorAlert();
  const { mutateAsync: deleteCategory } = useDeleteCategory();
  const { data: impact, error, refetch } = useCategoryImpact(category._id);

  useBackStep(() => {
    closeDialog();

    return false;
  });

  const parent = categories.find(({ _id }) => _id === category.parentId);
  const umbrella = parent ? getCategoryName(parent) : '';

  const describeImpact = ({ expenseCount, recurringCount, budgets }: CategoryImpact) =>
    [
      expenseCount > 0 && t('deleteDialog.expensesMove', { count: expenseCount, umbrella }),
      expenseCount === 0 && recurringCount === 0 && t('deleteDialog.empty'),
      recurringCount > 0 && t('deleteDialog.recurringMove', { umbrella }),
      budgets.length > 0 && `${t('deleteDialog.budgetGone')} ${describeBudgets(budgets)}`,
    ]
      .filter(Boolean)
      .join(' ');

  const deleteSub = async () => {
    await deleteCategory({ categoryId: category._id, moveTo: category.parentId ?? undefined });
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
      description={!error && (impact ? describeImpact(impact) : <Skeleton width="80%" />)}
      confirmLabel={t('deleteDialog.confirm')}
      isConfirmDisabled={!impact}
      onConfirm={deleteSub}
      onError={alertCategoryError}
    >
      {error && <ErrorState message={t('deleteDialog.loadError')} onRetry={refetch} />}
    </ConfirmDialog>
  );
};

export default DeleteSubCategoryDialog;
