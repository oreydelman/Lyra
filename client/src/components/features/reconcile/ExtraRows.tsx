import { Card, Divider, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import ExtraRowItem from '@/components/features/reconcile/ExtraRowItem';
import ShowMoreButton from '@/components/features/reconcile/ShowMoreButton';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';
import { useVisibleRows } from '@/components/features/reconcile/useVisibleRows';

interface ExtraRowsProps {
  flow: ReconcileFlow;
}

const ExtraRows = ({ flow }: ExtraRowsProps) => {
  const { t } = useTranslation('reconcile');
  const rows = flow.extraRows;
  const { visibleRows, hiddenCount, showMore } = useVisibleRows(rows);

  if (rows.length === 0) {
    return null;
  }

  return (
    <Column spacing={1}>
      <Column>
        <Typography fontWeight={700}>{t('extra.title', { count: rows.length })}</Typography>
        <Typography variant="caption" color="text.secondary">
          {t('extra.hint')}
        </Typography>
      </Column>
      <Card variant="outlined" sx={{ p: 1.5 }}>
        <Column spacing={1.5} divider={<Divider />}>
          {visibleRows.map(row => (
            <ExtraRowItem key={row.id} row={row} flow={flow} />
          ))}
          <ShowMoreButton hiddenCount={hiddenCount} showMore={showMore} />
        </Column>
      </Card>
    </Column>
  );
};

export default ExtraRows;
