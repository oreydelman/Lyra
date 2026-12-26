import { Skeleton } from '@mui/material';
import { IconFrame } from '@oreydelman/myui/ui';

import TileMenuButton from '@/components/shared/management/TileMenuButton';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import CategoriesDesktopView from '@/pages/Categories/components/CategoriesDesktopView';
import CategoriesMobileView from '@/pages/Categories/components/CategoriesMobileView';
import CategoryTileLayout from '@/pages/Categories/components/CategoryTileLayout';
import CategoryTilesGrid from '@/pages/Categories/components/CategoryTilesGrid';
import { CreatableCategoryType } from '@/types/Category';

// The categories every new user starts with.
const TILE_COUNT: Record<CreatableCategoryType, number> = { Expense: 10, Income: 3 };

const CategoriesSkeleton = () => {
  const isSmallScreen = useIsSmallScreen();

  const renderGrid = (type: CreatableCategoryType) => (
    <CategoryTilesGrid type={type}>
      {Array.from({ length: TILE_COUNT[type] }, (_, index) => (
        <CategoryTileLayout
          key={index}
          icon={
            <Skeleton variant="rounded" sx={{ borderRadius: '12px' }}>
              <IconFrame />
            </Skeleton>
          }
          name={<Skeleton width="70%" />}
          menu={<TileMenuButton />}
        />
      ))}
    </CategoryTilesGrid>
  );

  if (isSmallScreen) {
    return (
      <CategoriesMobileView countPlaceholder={<Skeleton width={104} />} renderGrid={renderGrid} />
    );
  }

  return (
    <CategoriesDesktopView expenseGrid={renderGrid('Expense')} incomeGrid={renderGrid('Income')} />
  );
};

export default CategoriesSkeleton;
