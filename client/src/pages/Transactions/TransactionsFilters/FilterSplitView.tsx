import { Row } from '@oreydelman/myui/layout';
import { useState } from 'react';

import FilterColumn from '@/pages/Transactions/TransactionsFilters/FilterColumn';
import FilterSectionList from '@/pages/Transactions/TransactionsFilters/FilterSectionList';
import { getFilterSplitViewStyle } from '@/pages/Transactions/TransactionsFilters/styles';
import { FilterSection } from '@/pages/Transactions/TransactionsFilters/useFilterSections';

interface FilterSplitViewProps {
  sections: FilterSection[];
}

const FilterSplitView = ({ sections }: FilterSplitViewProps) => {
  const [chosenKey, setChosenKey] = useState<FilterSection['key']>('category');
  const activeSection = sections.find(section => section.key === chosenKey) ?? sections[0];

  return (
    <Row sx={getFilterSplitViewStyle()}>
      {sections.length > 1 && (
        <FilterSectionList
          sections={sections}
          activeKey={activeSection.key}
          onSelect={setChosenKey}
        />
      )}
      <FilterColumn
        key={activeSection.key}
        title={activeSection.title}
        items={activeSection.items}
        selectedIds={activeSection.selectedIds}
        onChange={activeSection.onChange}
        searchField={activeSection.searchField}
        isTitleHidden
      />
    </Row>
  );
};

export default FilterSplitView;
