import { Box, Typography, useMediaQuery } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { AddTile } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import CategoryCard from '@/pages/Categories/components/CategoryCard';
import { getCategoryGridStyle, NARROW_PHONE } from '@/pages/Categories/components/styles';
import { CategoryDto, CreatableCategoryType } from '@/types/Category';

interface CategoryTilesGridProps {
  type: CreatableCategoryType;
  categories: CategoryDto[];
  selectCategory: (category: CategoryDto) => void;
  openCreateDialog: (type: CreatableCategoryType) => void;
}

const CategoryTilesGrid = ({
  type,
  categories,
  selectCategory,
  openCreateDialog,
}: CategoryTilesGridProps) => {
  const { t } = useTranslation('categories');
  const isNarrowPhone = useMediaQuery(NARROW_PHONE);

  return (
    <Column spacing={1.5}>
      <Box sx={getCategoryGridStyle()}>
        {categories.map(category => (
          <CategoryCard key={category._id} category={category} selectCategory={selectCategory} />
        ))}
        <AddTile
          variant={isNarrowPhone ? 'tile' : 'bar'}
          label={t('actions.createNew')}
          onClick={() => openCreateDialog(type)}
          sx={{ minHeight: { xs: 72, md: 64 } }}
        />
      </Box>
      {!categories.length && (
        <Typography variant="body2" color="text.secondary">
          {t(`emptySection.${type}`)}
        </Typography>
      )}
    </Column>
  );
};

export default CategoryTilesGrid;
