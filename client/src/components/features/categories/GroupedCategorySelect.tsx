import { Divider, ListSubheader, MenuItem } from '@mui/material';
import { RHFSelect } from '@oreydelman/myui/inputs';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { buildCategoryGroups } from '@/components/features/categories/buildCategoryGroups';
import CategoryOption from '@/components/features/categories/CategoryOption';
import { useCategoryPath } from '@/hooks/entities/useCategoryPath';
import { CategoryDto } from '@/types/Category';

interface GroupedCategorySelectProps {
  categories: CategoryDto[];
  children?: ReactNode;
}

// Not MyUI's RHFGroupedSelect: it can't list one option twice, and a frequent sub appears both
// at the top and under its umbrella.
const GroupedCategorySelect = ({ categories, children }: GroupedCategorySelectProps) => {
  const { t } = useTranslation('transactions');
  const { t: tCategories } = useTranslation('categories');
  const getCategoryPath = useCategoryPath();

  const renderSelected = (value: unknown) => {
    const selected = categories.find(({ _id }) => _id === value);

    return selected && <CategoryOption category={selected} name={getCategoryPath(selected)} />;
  };

  return (
    <RHFSelect
      name="category"
      label={t('fields.category')}
      required
      options={[]}
      slotProps={{ select: { renderValue: renderSelected } }}
    >
      {/* MUI Select reads its direct children, so the rows must be a flat array. */}
      {buildCategoryGroups(categories, tCategories).flatMap(({ label, options }, index) => [
        index > 0 ? <Divider key={`divider-${label}`} component="li" /> : null,
        label ? (
          <ListSubheader
            key={`header-${label}`}
            disableSticky
            sx={{
              fontSize: '0.7rem',
              color: 'text.secondary',
              lineHeight: '1.5rem',
              background: 'transparent',
            }}
          >
            {label}
          </ListSubheader>
        ) : null,
        ...options.map(({ key, value, content }) => (
          <MenuItem key={key} value={value}>
            {content}
          </MenuItem>
        )),
      ])}
      {children}
    </RHFSelect>
  );
};

export default GroupedCategorySelect;
