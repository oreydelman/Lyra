import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import CategoryTilesGrid from '@/pages/Categories/components/CategoryTilesGrid';
import { CategoryDto, CreatableCategoryType } from '@/types/Category';

interface CategoriesSectionProps {
  title: string;
  type: CreatableCategoryType;
  categories: CategoryDto[];
  selectCategory: (category: CategoryDto) => void;
  openCreateDialog: (type: CreatableCategoryType) => void;
}

const CategoriesSection = ({ title, ...gridProps }: CategoriesSectionProps) => (
  <Column spacing={1.25}>
    <Typography component="h2" variant="body2" fontWeight={600} color="text.secondary">
      {title}
    </Typography>
    <CategoryTilesGrid {...gridProps} />
  </Column>
);

export default CategoriesSection;
