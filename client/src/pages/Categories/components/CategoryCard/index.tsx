import type { SvgIconComponent } from '@mui/icons-material';
import CategoryIcon from '@mui/icons-material/Category';
import { IconFrame } from '@oreydelman/myui/ui';

import TileMenuButton from '@/components/shared/management/TileMenuButton';
import { categoryIconMap } from '@/constants/categoryIconMap';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import CategoryCardMenu from '@/pages/Categories/components/CategoryCard/CategoryCardMenu';
import CategoryTileLayout from '@/pages/Categories/components/CategoryTileLayout';
import { CategoryDto } from '@/types/Category';

interface CategoryCardProps {
  category: CategoryDto;
  selectCategory: (category: CategoryDto) => void;
}

const CategoryCard = ({ category, selectCategory }: CategoryCardProps) => {
  const getCategoryName = useCategoryName();

  return (
    <CategoryTileLayout
      onClick={() => selectCategory(category)}
      // categoryIconMap is typed as ElementType but only holds MUI icons.
      icon={
        <IconFrame
          icon={(categoryIconMap[category.icon] ?? CategoryIcon) as SvgIconComponent}
          color={category.color}
        />
      }
      name={getCategoryName(category)}
      menu={
        <TileMenuButton renderMenu={menu => <CategoryCardMenu category={category} {...menu} />} />
      }
    />
  );
};

export default CategoryCard;
