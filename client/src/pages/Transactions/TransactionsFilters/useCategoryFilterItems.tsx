import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import { buildGroupedItems } from '@/components/shared/inputs/MultiSelectChip/buildGroupedItems';
import { MultiSelectChipItem } from '@/components/shared/inputs/MultiSelectChip/MultiSelectChipList';
import { useCategories } from '@/hooks/entities/useCategories';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { CategoryDto } from '@/types/Category';

export const useCategoryFilterItems = (query: string = ''): MultiSelectChipItem[] => {
  const { t } = useTranslation('transactions');
  const { categories } = useCategories();
  const getCategoryName = useCategoryName();
  const term = query.trim().toLowerCase();

  const matchingCategories = categories.filter(category =>
    getCategoryName(category).toLowerCase().includes(term)
  );

  const toItem = (category: CategoryDto): MultiSelectChipItem => ({
    id: category._id,
    renderRow: () => (
      <Row spacing={1.5} alignItems="center" minWidth={0}>
        <CategoryIconFrame color={category.color} icon={category.icon} size="small" />
        <Typography variant="body2" noWrap>
          {getCategoryName(category)}
        </Typography>
      </Row>
    ),
  });

  return buildGroupedItems([
    {
      label: t('typeToggle.expenses'),
      items: matchingCategories.filter(category => category.type !== 'Income').map(toItem),
    },
    {
      label: t('typeToggle.income'),
      items: matchingCategories.filter(category => category.type === 'Income').map(toItem),
    },
  ]);
};
