import { ReconcileMissingRow } from '@lyra/shared';
import { Card, Divider } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import MissingRowItem from '@/components/features/reconcile/MissingRowItem';
import ShowMoreButton from '@/components/features/reconcile/ShowMoreButton';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';
import { useVisibleRows } from '@/components/features/reconcile/useVisibleRows';

interface MissingRowListProps {
  rows: ReconcileMissingRow[];
  flow: ReconcileFlow;
}

const MissingRowList = ({ rows, flow }: MissingRowListProps) => {
  const { visibleRows, hiddenCount, showMore } = useVisibleRows(rows);

  return (
    <Card variant="outlined" sx={{ p: 1 }}>
      <Column spacing={0.5} divider={<Divider />}>
        {visibleRows.map(row => (
          <MissingRowItem
            key={row.id}
            row={row}
            isSelected={flow.selectedIds.has(row.id)}
            toggle={() => flow.toggleRow(row.id)}
          />
        ))}
        <ShowMoreButton hiddenCount={hiddenCount} showMore={showMore} />
      </Column>
    </Card>
  );
};

export default MissingRowList;
