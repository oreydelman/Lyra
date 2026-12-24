import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import { formatShortDay } from '@/components/features/reconcile/formatDay';
import CurrencyText from '@/components/shared/ui/CurrencyText';

interface PairSideProps {
  label: string;
  rows: { id: string; name: string; date: string; amount: number }[];
}

const PairSide = ({ label, rows }: PairSideProps) => (
  <Column flex={1} minWidth={0} spacing={0.5}>
    <Typography variant="caption" color="text.secondary" fontWeight={700}>
      {label}
    </Typography>
    {rows.map(row => (
      <Column key={row.id}>
        <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
          {row.name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {formatShortDay(row.date)}
        </Typography>
        <CurrencyText value={-row.amount} variant="body2" fontWeight={600} />
      </Column>
    ))}
  </Column>
);

export default PairSide;
