import { ReconcileMissingRow } from '@lyra/shared';
import { Card, Divider } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import MissingRowItem from '@/components/features/reconcile/MissingRowItem';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';

interface MissingRowListProps {
  rows: ReconcileMissingRow[];
  flow: ReconcileFlow;
}

const MissingRowList = ({ rows, flow }: MissingRowListProps) => (
  <Card variant="outlined" sx={{ p: 1 }}>
    <Column spacing={0.5} divider={<Divider />}>
      {rows.map(row => (
        <MissingRowItem
          key={row.id}
          row={row}
          isSelected={flow.selectedIds.has(row.id)}
          toggle={() => flow.toggleRow(row.id)}
        />
      ))}
    </Column>
  </Card>
);

export default MissingRowList;
