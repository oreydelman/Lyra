import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CategoriesSection from '@/pages/Categories/components/CategoriesSection';
import { CategoryDto, CreatableCategoryType } from '@/types/Category';

interface CategoriesDesktopViewProps {
  expenseCategories: CategoryDto[];
  incomeCategories: CategoryDto[];
  selectCategory: (category: CategoryDto) => void;
  openCreateDialog: (type: CreatableCategoryType) => void;
}

const CategoriesDesktopView = ({
  expenseCategories,
  incomeCategories,
  selectCategory,
  openCreateDialog,
}: CategoriesDesktopViewProps) => {
  const { t } = useTranslation('categories');

  return (
    <Column spacing={3.5}>
      <CategoriesSection
        title={t('sections.Expense')}
        type="Expense"
        categories={expenseCategories}
        selectCategory={selectCategory}
        openCreateDialog={openCreateDialog}
      />
      <CategoriesSection
        title={t('sections.Income')}
        type="Income"
        categories={incomeCategories}
        selectCategory={selectCategory}
        openCreateDialog={openCreateDialog}
      />
    </Column>
  );
};

export default CategoriesDesktopView;
