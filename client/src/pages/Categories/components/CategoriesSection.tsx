import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { MetricChip } from '@oreydelman/myui/ui';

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
  <Column spacing={1.5}>
    <Row alignItems="center" spacing={1}>
      <Typography variant="h6" color="text.secondary">
        {title}
      </Typography>
      <MetricChip label={gridProps.categories.length} isLtr />
    </Row>
    <CategoryTilesGrid {...gridProps} />
  </Column>
);

export default CategoriesSection;
