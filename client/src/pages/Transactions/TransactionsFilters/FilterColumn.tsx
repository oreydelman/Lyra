import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import MultiSelectChipList, {
  MultiSelectChipItem,
} from '@/components/shared/inputs/MultiSelectChip/MultiSelectChipList';
import { getFilterColumnStyle } from '@/pages/Transactions/TransactionsFilters/styles';

interface FilterColumnProps {
  title: string;
  items: MultiSelectChipItem[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  searchField?: ReactNode;
  isTitleHidden?: boolean;
}

const FilterColumn = ({
  title,
  items,
  selectedIds,
  onChange,
  searchField,
  isTitleHidden = false,
}: FilterColumnProps) => {
  const toggleOption = (id: string) => {
    const isSelected = selectedIds.includes(id);

    onChange(isSelected ? selectedIds.filter(selected => selected !== id) : [...selectedIds, id]);
  };

  return (
    <Column role="group" aria-label={title} sx={getFilterColumnStyle()}>
      {!isTitleHidden && (
        <Typography variant="subtitle2" fontWeight={700} sx={{ px: 2, pt: 1.5, pb: 1 }}>
          {title}
        </Typography>
      )}
      {searchField}
      <MultiSelectChipList items={items} selectedIds={selectedIds} onToggle={toggleOption} />
    </Column>
  );
};

export default FilterColumn;
