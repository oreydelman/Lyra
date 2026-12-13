import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { AddTile, CardGrid } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import CategoryCard from '@/pages/Categories/components/CategoryCard';
import { CategoryDto, CreatableCategoryType } from '@/types/Category';

interface CategoryTilesGridProps {
  type: CreatableCategoryType;
  categories: CategoryDto[];
  selectCategory: (category: CategoryDto) => void;
  openCreateDialog: (type: CreatableCategoryType) => void;
}

export const CATEGORY_GRID_COLUMNS = { xs: 2, md: 3, lg: 4 };

const CategoryTilesGrid = ({
  type,
  categories,
  selectCategory,
  openCreateDialog,
}: CategoryTilesGridProps) => {
  const { t } = useTranslation('categories');

  return (
    <Column spacing={1.5}>
      <CardGrid columns={CATEGORY_GRID_COLUMNS} sx={{ gap: { xs: 1.5, md: 2 } }}>
        {categories.map(category => (
          <CategoryCard key={category._id} category={category} selectCategory={selectCategory} />
        ))}
        <AddTile label={t('actions.createNew')} onClick={() => openCreateDialog(type)} />
      </CardGrid>
      {!categories.length && (
        <Typography variant="body2" color="text.secondary">
          {t(`emptySection.${type}`)}
        </Typography>
      )}
    </Column>
  );
};

export default CategoryTilesGrid;
