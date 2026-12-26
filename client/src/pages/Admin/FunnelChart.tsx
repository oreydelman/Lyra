import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { AnalyticsOverviewDto } from '@/types/Admin';

import FunnelBar from './FunnelBar';
import { FunnelRow } from './funnelRows';

interface FunnelChartProps {
  rows: FunnelRow[];
  data: AnalyticsOverviewDto;
}

const FunnelChart = ({ rows, data }: FunnelChartProps) => {
  const { t } = useTranslation('admin');
  const max = Math.max(...rows.map(row => row.getValue(data)), 1);

  return (
    <Column spacing={1.5}>
      {rows.map(row => (
        <FunnelBar
          key={row.labelKey}
          label={t(row.labelKey)}
          value={row.getValue(data)}
          share={Math.min(row.getValue(data) / max, 1)}
          color={row.color}
        />
      ))}
    </Column>
  );
};

export default FunnelChart;
