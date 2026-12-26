import { Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import FunnelBar from './FunnelBar';
import { FunnelRow } from './funnelRows';

const FunnelChartSkeleton = ({ rows }: { rows: FunnelRow[] }) => {
  const { t } = useTranslation('admin');

  return (
    <Column spacing={1.5}>
      {rows.map(row => (
        <FunnelBar
          key={row.labelKey}
          label={t(row.labelKey)}
          value={<Skeleton width={24} sx={{ marginInlineStart: 'auto' }} />}
          share={0}
          color={row.color}
        />
      ))}
    </Column>
  );
};

export default FunnelChartSkeleton;
