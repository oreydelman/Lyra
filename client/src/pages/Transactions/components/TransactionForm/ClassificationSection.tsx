import { TransactionFormValues } from '@lyra/shared';
import { Grid } from '@mui/material';
import { useFormContext, useWatch } from 'react-hook-form';

import CategoriesSelect from '@/components/features/categories/CategoriesSelect';
import CreateCategoryBottomSheet from '@/components/features/categories/CreateCategoryBottomSheet';
import FieldSkeleton from '@/components/shared/ui/FieldSkeleton';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useOpen } from '@/hooks/common/useOpen';
import { useCategories } from '@/hooks/entities/useCategories';
import CreateCategoryDialog from '@/pages/Categories/components/dialogs/CreateCategoryDialog';
import { CategoryDto } from '@/types/Category';

const ClassificationSection = () => {
  const { control, setValue } = useFormContext<TransactionFormValues>();
  const { categories, isLoading } = useCategories();
  const isSmallScreen = useIsSmallScreen();
  const [isCreateNewCategoryOpen, openCreateNewCategory, closeCreateNewCategory] = useOpen();

  const transactionType = useWatch({ control, name: 'type' });

  const isExpenseOrIncomeTx = transactionType === 'Expense' || transactionType === 'Income';

  const matchesTransactionType = (category: CategoryDto) => {
    if (category.type === 'Savings') {
      return isExpenseOrIncomeTx;
    }

    return category.type.toLowerCase() === transactionType?.toLowerCase();
  };

  const filteredCategories = categories.filter(matchesTransactionType);

  const gridSize = { xs: 12, sm: 6 };

  const selectCreatedCategory = (category: CategoryDto) => {
    setValue('category', category._id, { shouldValidate: true });
    closeCreateNewCategory();
  };

  const categoryType = transactionType === 'Transfer' ? 'Expense' : transactionType;

  return (
    <>
      {!isLoading ? (
        <Grid size={gridSize}>
          <CategoriesSelect
            filteredCategories={filteredCategories}
            openCreateNewCategory={openCreateNewCategory}
            grouped
          />
        </Grid>
      ) : (
        <Grid size={gridSize}>
          <FieldSkeleton />
        </Grid>
      )}
      {isSmallScreen
        ? isCreateNewCategoryOpen && (
            <CreateCategoryBottomSheet
              open={isCreateNewCategoryOpen}
              transactionType={categoryType}
              onClose={closeCreateNewCategory}
              onCreated={selectCreatedCategory}
            />
          )
        : isCreateNewCategoryOpen && (
            <CreateCategoryDialog
              isOpen={isCreateNewCategoryOpen}
              closeDialog={closeCreateNewCategory}
              onCreated={selectCreatedCategory}
              categoryType={categoryType}
            />
          )}
    </>
  );
};

export default ClassificationSection;
