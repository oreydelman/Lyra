import { useTranslation } from 'react-i18next';

import { useMoveCategory } from '@/hooks/entities/useCategoryChanges';
import { fetchCategoryImpact } from '@/hooks/entities/useCategoryImpact';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { OpenCategoryDialog } from '@/pages/Categories/categoryDialog';
import { useCategoryErrorAlert } from '@/pages/Categories/useCategoryErrorAlert';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { CategoryDto } from '@/types/Category';

export interface CategoryMoves {
  moveUnder: (category: CategoryDto, umbrella: CategoryDto) => void;
  takeOut: (category: CategoryDto) => void;
}

export const useCategoryMoves = (openDialog: OpenCategoryDialog): CategoryMoves => {
  const { t } = useTranslation('categories');
  const getCategoryName = useCategoryName();
  const { alertSuccess } = useSnackbar();
  const alertCategoryError = useCategoryErrorAlert();
  const { mutateAsync: moveCategory } = useMoveCategory();

  const moveUnder = async (category: CategoryDto, umbrella: CategoryDto) => {
    try {
      const { budgets: incomingBudgets } = await fetchCategoryImpact(umbrella._id);

      if (incomingBudgets.length > 0) {
        const { budgets: ownBudgets } = await fetchCategoryImpact(category._id);

        openDialog({ kind: 'moveUnder', category, umbrella, incomingBudgets, ownBudgets });

        return;
      }

      await moveCategory({ categoryId: category._id, parentId: umbrella._id });
      alertSuccess(
        t('messages.movedUnder', {
          name: getCategoryName(category),
          umbrella: getCategoryName(umbrella),
        })
      );
    } catch (error) {
      alertCategoryError(error);
    }
  };

  const takeOut = async (category: CategoryDto) => {
    try {
      const { data } = await moveCategory({ categoryId: category._id, parentId: null });

      alertSuccess(t('messages.tookOut', { name: getCategoryName(data) }));
    } catch (error) {
      alertCategoryError(error);
    }
  };

  return { moveUnder, takeOut };
};
