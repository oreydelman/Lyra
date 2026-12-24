import { ReconcileMissingRow } from '@lyra/shared';
import { Checkbox, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { formatShortDay } from '@/components/features/reconcile/formatDay';
import CurrencyText from '@/components/shared/ui/CurrencyText';

interface MissingRowItemProps {
  row: ReconcileMissingRow;
  isSelected: boolean;
  toggle: () => void;
}

const MissingRowItem = ({ row, isSelected, toggle }: MissingRowItemProps) => {
  const { t } = useTranslation('reconcile');

  return (
    <Row component="label" alignItems="center" spacing={1} sx={{ cursor: 'pointer' }}>
      <Checkbox checked={isSelected} onChange={toggle} />
      <Column flex={1} minWidth={0}>
        <Typography sx={{ overflowWrap: 'anywhere' }}>{row.name}</Typography>
        <Typography variant="caption" color="text.secondary">
          {row.isInstallment
            ? t('results.purchasedOn', { date: formatShortDay(row.originalDate) })
            : formatShortDay(row.date)}
        </Typography>
        {row.isPending && (
          <Typography variant="caption" color="warning.main">
            {t('results.pendingLine')}
          </Typography>
        )}
        {row.chargeState === 'upcoming' && (
          <Typography variant="caption" color="info.main">
            {t('results.chargedOn', { date: formatShortDay(row.chargeDate) })}
          </Typography>
        )}
      </Column>
      <CurrencyText value={-row.amount} hasColor hasSign fontWeight={600} />
    </Row>
  );
};

export default MissingRowItem;
