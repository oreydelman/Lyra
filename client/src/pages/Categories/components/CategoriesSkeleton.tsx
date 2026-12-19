import { CardGridSkeleton } from '@oreydelman/myui/ui';

const CategoriesSkeleton = () => (
  <CardGridSkeleton count={8} cardHeight={64} columns={{ xs: 2, md: 4 }} />
);

export default CategoriesSkeleton;
