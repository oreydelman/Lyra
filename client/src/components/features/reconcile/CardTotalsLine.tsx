import { ReconcileCardTotals } from '@lyra/shared';
import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { formatShortDay } from '@/components/features/reconcile/formatDay';
import { useMoney } from '@/components/features/reconcile/useMoney';

interface CardTotalsLineProps {
  totals: ReconcileCardTotals;
}

const CardTotalsLine = ({ totals }: CardTotalsLineProps) => {
  const { t } = useTranslation('reconcile');
  const money = useMoney();

  return (
    <Typography variant="caption" color="text.secondary">
      {t('results.cardTotals', {
        file: money(totals.file),
        lyra: money(totals.lyra),
        from: formatShortDay(totals.from),
        to: formatShortDay(totals.to),
      })}
    </Typography>
  );
};

export default CardTotalsLine;
