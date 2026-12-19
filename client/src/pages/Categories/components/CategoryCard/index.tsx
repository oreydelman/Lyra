import type { SvgIconComponent } from '@mui/icons-material';
import CategoryIcon from '@mui/icons-material/Category';
import { Box, Typography } from '@mui/material';
import { IconFrame } from '@oreydelman/myui/ui';

import EntityTile from '@/components/shared/management/EntityTile';
import TileMenuButton from '@/components/shared/management/TileMenuButton';
import { categoryIconMap } from '@/constants/categoryIconMap';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import CategoryCardMenu from '@/pages/Categories/components/CategoryCard/CategoryCardMenu';
import {
  getCategoryNameStyle,
  getCategoryTileContentStyle,
} from '@/pages/Categories/components/styles';
import { CategoryDto } from '@/types/Category';

interface CategoryCardProps {
  category: CategoryDto;
  selectCategory: (category: CategoryDto) => void;
}

const CategoryCard = ({ category, selectCategory }: CategoryCardProps) => {
  const getCategoryName = useCategoryName();

  return (
    <EntityTile
      onClick={() => selectCategory(category)}
      sx={{ minHeight: { xs: 72, md: 64 }, paddingInlineStart: 1.25, py: 0.5, display: 'flex' }}
    >
      <Box sx={getCategoryTileContentStyle()}>
        {/* categoryIconMap is typed as ElementType but only holds MUI icons. */}
        <IconFrame
          icon={(categoryIconMap[category.icon] ?? CategoryIcon) as SvgIconComponent}
          color={category.color}
        />
        <Typography fontWeight={600} sx={getCategoryNameStyle()}>
          {getCategoryName(category)}
        </Typography>
        <TileMenuButton renderMenu={menu => <CategoryCardMenu category={category} {...menu} />} />
      </Box>
    </EntityTile>
  );
};

export default CategoryCard;
