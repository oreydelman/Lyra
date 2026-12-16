import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';

import FunnelBar from './FunnelBar';
import { FunnelRow } from './useAdminAnalytics';

interface FunnelBarListProps {
  rows: FunnelRow[];
  max: number;
}

const FunnelBarList = ({ rows, max }: FunnelBarListProps) => {
  const { t } = useTranslation('admin');

  return (
    <Column spacing={1.5}>
      {rows.map(({ labelKey, value, color }) => (
        <FunnelBar key={labelKey} label={t(labelKey)} value={value} max={max} color={color} />
      ))}
    </Column>
  );
};

export default FunnelBarList;
