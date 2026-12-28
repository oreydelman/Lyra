import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { Divider, MenuItem, Typography } from '@mui/material';
import { RHFSelect } from '@oreydelman/myui/inputs';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CategoryOption from '@/components/features/categories/CategoryOption';
import GroupedCategorySelect from '@/components/features/categories/GroupedCategorySelect';
import { useCategories } from '@/hooks/entities/useCategories';
import { useCategoryPath } from '@/hooks/entities/useCategoryPath';
import { CategoryDto } from '@/types/Category';

interface CategoriesSelectProps {
  filteredCategories?: CategoryDto[];
  openCreateNewCategory?: () => void;
  grouped?: boolean;
}

const CategoriesSelect = ({
  filteredCategories,
  openCreateNewCategory,
  grouped = false,
}: CategoriesSelectProps) => {
  const { t } = useTranslation('transactions');
  const { t: tCategories } = useTranslation('categories');
  const { categories } = useCategories();
  const getCategoryPath = useCategoryPath();

  const source = filteredCategories ?? categories;
  const extraItems = openCreateNewCategory && [
    <Divider key="create-divider" />,
    <MenuItem key="create-new" onClick={openCreateNewCategory} sx={{ color: 'primary.main' }}>
      <Row spacing={1} alignItems="center">
        <AddCircleOutlineIcon fontSize="small" />
        <Typography fontWeight={600}>{tCategories('actions.createNew')}</Typography>
      </Row>
    </MenuItem>,
  ];

  if (grouped) {
    return <GroupedCategorySelect categories={source}>{extraItems}</GroupedCategorySelect>;
  }

  return (
    <RHFSelect
      name="category"
      label={t('fields.category')}
      required
      options={[...source].reverse().map(category => ({
        label: getCategoryPath(category),
        value: category._id,
        content: <CategoryOption category={category} name={getCategoryPath(category)} />,
      }))}
    >
      {extraItems}
    </RHFSelect>
  );
};

export default CategoriesSelect;
