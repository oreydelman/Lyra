import { Box, Collapse } from '@mui/material';
import { ToggleGroup } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import GroupedCategorySelect from '@/components/features/categories/GroupedCategorySelect';
import CategoryForm from '@/pages/Categories/components/CategoryForm';
import { CategoryDto } from '@/types/Category';

export type CategoryDestination = 'existing' | 'new';

interface CategoryDestinationFieldsProps {
  destination: CategoryDestination;
  chooseDestination: (destination: CategoryDestination) => void;
  existingCategories: CategoryDto[];
}

const CategoryDestinationFields = ({
  destination,
  chooseDestination,
  existingCategories,
}: CategoryDestinationFieldsProps) => {
  const { t } = useTranslation('categories');

  return (
    <Column>
      {existingCategories.length > 0 && (
        <ToggleGroup
          value={destination}
          onChange={chooseDestination}
          options={[
            { value: 'existing', label: t('deleteDialog.existingCategory') },
            { value: 'new', label: t('deleteDialog.newCategory') },
          ]}
        />
      )}
      <Collapse in={destination === 'existing'} unmountOnExit>
        <Box sx={{ pt: 2 }}>
          <GroupedCategorySelect categories={existingCategories} />
        </Box>
      </Collapse>
      <Collapse in={destination === 'new'} unmountOnExit>
        <Box sx={{ pt: 2 }}>
          <CategoryForm hideTypeToggle />
        </Box>
      </Collapse>
    </Column>
  );
};

export default CategoryDestinationFields;
