import { CategoryBudgetMonth } from '@lyra/shared';
import { Typography } from '@mui/material';
import { ConfirmDialog } from '@oreydelman/myui/dialogs';
import { useTranslation } from 'react-i18next';

import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import { useBackStep } from '@/hooks/common/useBackStep';
import { useBudgetFromNowText } from '@/hooks/entities/useBudgetFromNowText';
import { useMoveCategory } from '@/hooks/entities/useCategoryChanges';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { useCategoryErrorAlert } from '@/pages/Categories/useCategoryErrorAlert';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { CategoryDto } from '@/types/Category';
import { getMonthName } from '@/utils/monthNames';

interface MoveUnderDialogProps {
  category: CategoryDto;
  umbrella: CategoryDto;
  incomingBudgets: CategoryBudgetMonth[];
  ownBudgets: CategoryBudgetMonth[];
  closeDialog: () => void;
}

// Shown only when the category moves under one that has a budget, which it then receives.
const MoveUnderDialog = ({
  category,
  umbrella,
  incomingBudgets,
  ownBudgets,
  closeDialog,
}: MoveUnderDialogProps) => {
  const { t, i18n } = useTranslation('categories');
  const getCategoryName = useCategoryName();
  const describeBudgets = useBudgetFromNowText();
  const formatAmount = useCurrencyFormatter();
  const { alertSuccess } = useSnackbar();
  const alertCategoryError = useCategoryErrorAlert();
  const { mutateAsync: moveCategory } = useMoveCategory();

  useBackStep(() => {
    closeDialog();

    return false;
  });

  const names = { name: getCategoryName(category), umbrella: getCategoryName(umbrella) };
  const shared = incomingBudgets
    .map(({ year, month, limit }) => {
      const own = ownBudgets.find(budget => budget.year === year && budget.month === month);

      return own && { month, total: limit + own.limit };
    })
    .find(Boolean);

  const move = async () => {
    await moveCategory({
      categoryId: category._id,
      parentId: umbrella._id,
      takesUmbrellaBudget: true,
    });
    alertSuccess(t('messages.movedUnder', names));
  };

  return (
    <ConfirmDialog
      isOpen
      closeDialog={closeDialog}
      title={t('moveUnder.title', names)}
      description={`${t('moveUnder.takesBudget', names)} ${describeBudgets(incomingBudgets)} ${t('budgetFromNow.pastStays')}`}
      confirmLabel={t('moveUnder.confirm')}
      confirmColor="primary"
      onConfirm={move}
      onError={alertCategoryError}
    >
      {shared && (
        <Typography variant="body2">
          {t('moveUnder.addsUp', {
            ...names,
            month: getMonthName(shared.month - 1, i18n.language),
            total: formatAmount(shared.total),
          })}
        </Typography>
      )}
    </ConfirmDialog>
  );
};

export default MoveUnderDialog;
