import { Box, Typography, useMediaQuery } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { AddTile } from '@oreydelman/myui/ui';
import { Children, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import {
  CATEGORY_TILE_MIN_HEIGHT,
  getCategoryGridStyle,
  NARROW_PHONE,
} from '@/pages/Categories/components/styles';
import { CreatableCategoryType } from '@/types/Category';

interface CategoryTilesGridProps {
  type: CreatableCategoryType;
  // Left out while loading: then nothing in the grid reacts yet.
  openCreateDialog?: (type: CreatableCategoryType) => void;
  // Full-width cards above the tiles.
  umbrellas?: ReactNode[];
  children: ReactNode;
}

const CategoryTilesGrid = ({
  type,
  openCreateDialog,
  umbrellas = [],
  children,
}: CategoryTilesGridProps) => {
  const { t } = useTranslation('categories');
  const isNarrowPhone = useMediaQuery(NARROW_PHONE);

  return (
    <Column spacing={1.5} inert={!openCreateDialog}>
      {umbrellas}
      <Box sx={getCategoryGridStyle()}>
        {children}
        <AddTile
          variant={isNarrowPhone ? 'tile' : 'bar'}
          label={t('actions.createNew')}
          onClick={() => openCreateDialog?.(type)}
          sx={{ minHeight: CATEGORY_TILE_MIN_HEIGHT }}
        />
      </Box>
      {Children.count(children) + umbrellas.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          {t(`emptySection.${type}`)}
        </Typography>
      )}
    </Column>
  );
};

export default CategoryTilesGrid;
