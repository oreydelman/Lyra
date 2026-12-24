import { MetricChip } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

const BalancingEntryChip = () => {
  const { t } = useTranslation('reconcile');

  return (
    <MetricChip label={t('balancing.chip')} color="secondary" tooltip={t('balancing.tooltip')} />
  );
};

export default BalancingEntryChip;
