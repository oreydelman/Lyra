import { Chip, List, ListItemButton, Typography } from '@mui/material';

import { getFilterSectionListStyle } from '@/pages/Transactions/TransactionsFilters/styles';
import { FilterSection } from '@/pages/Transactions/TransactionsFilters/useFilterSections';

interface FilterSectionListProps {
  sections: FilterSection[];
  activeKey: FilterSection['key'];
  onSelect: (key: FilterSection['key']) => void;
}

const FilterSectionList = ({ sections, activeKey, onSelect }: FilterSectionListProps) => (
  <List disablePadding sx={getFilterSectionListStyle()}>
    {sections.map(section => (
      <ListItemButton
        key={section.key}
        selected={section.key === activeKey}
        aria-pressed={section.key === activeKey}
        onClick={() => onSelect(section.key)}
        sx={{ flexGrow: 0, minHeight: 52, px: 1.5, justifyContent: 'space-between', gap: 1 }}
      >
        <Typography variant="body2" fontWeight={600}>
          {section.title}
        </Typography>
        {section.selectedCount > 0 && (
          <Chip label={section.selectedCount} color="primary" size="small" />
        )}
      </ListItemButton>
    ))}
  </List>
);

export default FilterSectionList;
