import { Column } from '@oreydelman/myui/layout';

import { RingItem } from '@/pages/Budgets/components/BudgetRings/ringItems';
import RingTile from '@/pages/Budgets/components/BudgetRings/RingTile';
import { getRingGridStyle } from '@/pages/Budgets/components/BudgetRings/styles';

interface RingGridProps {
  items: RingItem[];
  selectedIds: string[];
  select: (id: string) => void;
}

const RingGrid = ({ items, selectedIds, select }: RingGridProps) => (
  <Column sx={getRingGridStyle()}>
    {items.map(item => (
      <RingTile
        key={item.id}
        item={item}
        isSelected={selectedIds.includes(item.id)}
        select={() => select(item.id)}
      />
    ))}
  </Column>
);

export default RingGrid;
