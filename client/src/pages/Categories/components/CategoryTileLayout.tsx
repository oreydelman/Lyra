import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';

import EntityTile from '@/components/shared/management/EntityTile';
import {
  CATEGORY_TILE_MIN_HEIGHT,
  getCategoryNameStyle,
  getCategoryTileContentStyle,
  getFramelessTileStyle,
} from '@/pages/Categories/components/styles';

interface CategoryTileLayoutProps {
  icon: ReactNode;
  name: ReactNode;
  menu: ReactNode;
  onClick?: () => void;
  // Without a frame of its own, for a tile that heads a card.
  isFrameless?: boolean;
}

const CategoryTileLayout = ({
  icon,
  name,
  menu,
  onClick,
  isFrameless = false,
}: CategoryTileLayoutProps) => (
  <EntityTile
    onClick={onClick}
    sx={[
      {
        minHeight: CATEGORY_TILE_MIN_HEIGHT,
        paddingInlineStart: 1.25,
        py: 0.5,
        display: 'flex',
      },
      isFrameless && getFramelessTileStyle(),
    ]}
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
