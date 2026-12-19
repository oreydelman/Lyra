import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { Typography } from '@mui/material';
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
  const categories = type === 'Expense' ? expenseCategories : incomeCategories;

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
      <Column spacing={1.25}>
        <Typography variant="body2" fontWeight={600} color="text.secondary">
          {t(`count.${type}`, { count: categories.length })}
        </Typography>
        <CategoryTilesGrid
          type={type}
          categories={categories}
          selectCategory={selectCategory}
          openCreateDialog={openCreateDialog}
        />
      </Column>
      {categories.length > 0 && (
        <Typography variant="caption" color="text.secondary" textAlign="center">
          {t('tapToEdit')}
        </Typography>
      )}
    </Column>
  );
};

export default CategoriesMobileView;
