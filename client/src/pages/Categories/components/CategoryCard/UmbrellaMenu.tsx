import type { SvgIconComponent } from '@mui/icons-material';
import CategoryIcon from '@mui/icons-material/Category';
import { ActionMenu } from '@oreydelman/myui/ui';

import { categoryIconMap } from '@/constants/categoryIconMap';
import { useCategories } from '@/hooks/entities/useCategories';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { CategoryDto } from '@/types/Category';
import { isUmbrella, listPossibleUmbrellas } from '@/utils/entities/categoryTree';

interface UmbrellaMenuProps {
  category: CategoryDto;
  anchorEl: HTMLElement | null;
  closeMenu: () => void;
  onChoose: (umbrella: CategoryDto) => void;
}

// The categories this one can move under. The ones that already hold others come first.
const UmbrellaMenu = ({ category, anchorEl, closeMenu, onChoose }: UmbrellaMenuProps) => {
  const { categories } = useCategories();
  const getCategoryName = useCategoryName();

  const rank = (candidate: CategoryDto) => (isUmbrella(categories, candidate._id) ? 0 : 1);
  const candidates = [...listPossibleUmbrellas(categories, category)].sort(
    (a, b) => rank(a) - rank(b) || getCategoryName(a).localeCompare(getCategoryName(b))
  );
  const regularStart = candidates.findIndex(candidate => rank(candidate) === 1);

  return (
    <ActionMenu
      anchorEl={anchorEl}
      open={!!anchorEl}
      onClose={closeMenu}
      items={candidates.map((candidate, index) => ({
        label: getCategoryName(candidate),
        // categoryIconMap is typed as ElementType but only holds MUI icons.
        icon: (categoryIconMap[candidate.icon] ?? CategoryIcon) as SvgIconComponent,
        hasDivider: index > 0 && index === regularStart,
        onClick: () => onChoose(candidate),
      }))}
      slotProps={{ paper: { sx: { maxHeight: 360 } } }}
    />
  );
};

export default UmbrellaMenu;
