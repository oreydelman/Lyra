import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { ToggleGroup } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import CategoryTilesGrid from '@/pages/Categories/components/CategoryTilesGrid';
import { CategoryDto, CreatableCategoryType } from '@/types/Category';

interface CategoriesMobileViewProps {
  expenseCategories: CategoryDto[];
  incomeCategories: CategoryDto[];
  selectCategory: (category: CategoryDto) => void;
  openCreateDialog: (type: CreatableCategoryType) => void;
}

const CategoriesMobileView = ({
  expenseCategories,
  incomeCategories,
  selectCategory,
  openCreateDialog,
}: CategoriesMobileViewProps) => {
  const { t } = useTranslation('categories');
  const [type, setType] = useState<CreatableCategoryType>('Expense');

  return (
    <Column spacing={2}>
      <ToggleGroup
        value={type}
        onChange={setType}
        options={[
          { value: 'Expense', label: t('options.expense'), icon: TrendingDownIcon, color: 'error' },
          { value: 'Income', label: t('options.income'), icon: TrendingUpIcon, color: 'success' },
        ]}
      />
      <CategoryTilesGrid
        type={type}
        categories={type === 'Expense' ? expenseCategories : incomeCategories}
        selectCategory={selectCategory}
        openCreateDialog={openCreateDialog}
      />
    </Column>
  );
};

export default CategoriesMobileView;
