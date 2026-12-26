import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';

import EntityTile from '@/components/shared/management/EntityTile';
import {
  CATEGORY_TILE_MIN_HEIGHT,
  getCategoryNameStyle,
  getCategoryTileContentStyle,
} from '@/pages/Categories/components/styles';

interface CategoryTileLayoutProps {
  icon: ReactNode;
  name: ReactNode;
  menu: ReactNode;
  onClick?: () => void;
}

const CategoryTileLayout = ({ icon, name, menu, onClick }: CategoryTileLayoutProps) => (
  <EntityTile
    onClick={onClick}
    sx={{
      minHeight: CATEGORY_TILE_MIN_HEIGHT,
      paddingInlineStart: 1.25,
      py: 0.5,
      display: 'flex',
    }}
  >
    <Box sx={getCategoryTileContentStyle()}>
      {icon}
      <Typography component="div" fontWeight={600} sx={getCategoryNameStyle()}>
        {name}
      </Typography>
      {menu}
    </Box>
  </EntityTile>
);

export default CategoryTileLayout;
