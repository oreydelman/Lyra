import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import FunnelBar from './FunnelBar';

interface UsageRow {
  key: string;
  label: string;
  value: number;
}

interface YearWrapUsageGroupProps {
  title: string;
  scope: string;
  color: string;
  rows: UsageRow[];
}

const YearWrapUsageGroup = ({ title, scope, color, rows }: YearWrapUsageGroupProps) => {
  const max = Math.max(...rows.map(({ value }) => value), 1);

  return (
    <Column spacing={1.5}>
      <Column>
        <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{title}</Typography>
        <Typography variant="caption" color="text.secondary">
          {scope}
        </Typography>
      </Column>
      {rows.map(({ key, label, value }) => (
        <FunnelBar key={key} label={label} value={value} share={value / max} color={color} />
      ))}
    </Column>
  );
};

export default YearWrapUsageGroup;
