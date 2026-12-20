import { ReconcileMissingRow } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import MissingRowList from '@/components/features/reconcile/MissingRowList';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';

interface MissingRowGroupProps {
  title: string;
  hint: string;
  rows: ReconcileMissingRow[];
  flow: ReconcileFlow;
}

const MissingRowGroup = ({ title, hint, rows, flow }: MissingRowGroupProps) => {
  if (rows.length === 0) {
    return null;
  }

  return (
    <Column spacing={1}>
      <Column>
        <Typography fontWeight={700}>{title}</Typography>
        <Typography variant="caption" color="text.secondary">
          {hint}
        </Typography>
      </Column>
      <MissingRowList rows={rows} flow={flow} />
    </Column>
  );
};

export default MissingRowGroup;
