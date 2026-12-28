import type { SvgIconComponent } from '@mui/icons-material';
import CategoryIcon from '@mui/icons-material/Category';
import { IconFrame } from '@oreydelman/myui/ui';

import TileMenuButton from '@/components/shared/management/TileMenuButton';
import { categoryIconMap } from '@/constants/categoryIconMap';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { OpenCategoryDialog } from '@/pages/Categories/categoryDialog';
import CategoryCardMenu from '@/pages/Categories/components/CategoryCard/CategoryCardMenu';
import CategoryTileLayout from '@/pages/Categories/components/CategoryTileLayout';
import { CategoryMoves } from '@/pages/Categories/useCategoryMoves';
import { CategoryDto } from '@/types/Category';

interface CategoryCardProps {
  category: CategoryDto;
  isFrameless?: boolean;
  openDialog: OpenCategoryDialog;
  moves: CategoryMoves;
}

const CategoryCard = ({ category, isFrameless, openDialog, moves }: CategoryCardProps) => {
  const getCategoryName = useCategoryName();

  return (
    <CategoryTileLayout
      isFrameless={isFrameless}
      onClick={() => openDialog({ kind: 'edit', category })}
      // categoryIconMap is typed as ElementType but only holds MUI icons.
      icon={
        <IconFrame
          icon={(categoryIconMap[category.icon] ?? CategoryIcon) as SvgIconComponent}
          color={category.color}
        />
      }
      name={getCategoryName(category)}
      menu={
        <TileMenuButton
          renderMenu={menu => (
            <CategoryCardMenu category={category} openDialog={openDialog} moves={moves} {...menu} />
          )}
        />
      }
    />
  );
};

export default CategoryCard;
