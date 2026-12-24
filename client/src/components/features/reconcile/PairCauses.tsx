import { ReconcilePair } from '@lyra/shared';
import { Row } from '@oreydelman/myui/layout';
import { MetricChip } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { useMoney } from '@/components/features/reconcile/useMoney';

interface PairCausesProps {
  pair: ReconcilePair;
}

const PairCauses = ({ pair }: PairCausesProps) => {
  const { t } = useTranslation('reconcile');
  const money = useMoney();
  const causes = [
    pair.amountDiff !== 0 && t('pairs.amountDiff', { amount: money(Math.abs(pair.amountDiff)) }),
    pair.dayDiff > 0 && t('pairs.dayDiff', { count: pair.dayDiff }),
    pair.isWrongMethod && t('pairs.wrongMethod'),
  ].filter((cause): cause is string => !!cause);

  if (causes.length === 0) {
    return null;
  }

  return (
    <Row spacing={0.5} flexWrap="wrap" useFlexGap>
      {causes.map(cause => (
        <MetricChip key={cause} label={cause} color="warning" />
      ))}
    </Row>
  );
};

export default PairCauses;
