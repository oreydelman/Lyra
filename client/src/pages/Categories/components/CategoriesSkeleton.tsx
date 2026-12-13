import { CardGridSkeleton } from '@oreydelman/myui/ui';

import { CATEGORY_GRID_COLUMNS } from '@/pages/Categories/components/CategoryTilesGrid';

const CategoriesSkeleton = () => (
  <CardGridSkeleton count={8} cardHeight={104} columns={CATEGORY_GRID_COLUMNS} />
);

export default CategoriesSkeleton;
