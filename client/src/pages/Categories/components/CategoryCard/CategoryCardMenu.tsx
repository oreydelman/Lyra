import { ActionMenu } from '@oreydelman/myui/ui';
import { useState } from 'react';

import { TileMenuProps } from '@/components/shared/management/TileMenuButton';
import { OpenCategoryDialog } from '@/pages/Categories/categoryDialog';
import UmbrellaMenu from '@/pages/Categories/components/CategoryCard/UmbrellaMenu';
import { useCategoryMenuItems } from '@/pages/Categories/components/CategoryCard/useCategoryMenuItems';
import { CategoryMoves } from '@/pages/Categories/useCategoryMoves';
import { CategoryDto } from '@/types/Category';

interface CategoryCardMenuProps extends TileMenuProps {
  category: CategoryDto;
  openDialog: OpenCategoryDialog;
  moves: CategoryMoves;
}

const CategoryCardMenu = ({
  category,
  openDialog,
  moves,
  anchorEl,
  open,
  handleMenuClose,
}: CategoryCardMenuProps) => {
  const [umbrellaAnchor, setUmbrellaAnchor] = useState<HTMLElement | null>(null);

  const items = useCategoryMenuItems({
    category,
    openDialog,
    moves,
    chooseUmbrella: () => setUmbrellaAnchor(anchorEl),
  });

  return (
    <>
      <ActionMenu anchorEl={anchorEl} open={open} onClose={handleMenuClose} items={items} />
      <UmbrellaMenu
        category={category}
        anchorEl={umbrellaAnchor}
        closeMenu={() => setUmbrellaAnchor(null)}
        onChoose={umbrella => moves.moveUnder(category, umbrella)}
      />
    </>
  );
};

export default CategoryCardMenu;
