import { ReconcileExtraRow } from '@lyra/shared';
import { Typography } from '@mui/material';
import { ExpandableSection, ListRow } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { formatShortDay } from '@/components/features/reconcile/formatDay';
import CurrencyText from '@/components/shared/ui/CurrencyText';

interface ExtraRowsProps {
  rows: ReconcileExtraRow[];
}

const ExtraRows = ({ rows }: ExtraRowsProps) => {
  const { t } = useTranslation('reconcile');

  if (rows.length === 0) {
    return null;
  }

  return (
    <ExpandableSection title={t('results.extra', { count: rows.length })}>
      <Typography variant="caption" color="text.secondary">
        {t('results.extraHint')}
      </Typography>
      {rows.map(row => (
        <ListRow
          key={row.id}
          title={row.name}
          subtitle={formatShortDay(row.date)}
          value={<CurrencyText value={-row.amount} hasColor hasSign />}
        />
      ))}
    </ExpandableSection>
  );
};

export default ExtraRows;
