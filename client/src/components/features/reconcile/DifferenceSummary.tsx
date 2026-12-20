import { fromCents } from '@lyra/shared';
import CheckIcon from '@mui/icons-material/Check';
import { useTranslation } from 'react-i18next';

import { useMoney } from '@/components/features/reconcile/useMoney';
import IconText from '@/components/shared/ui/IconText';

interface DifferenceSummaryProps {
  differenceCents: number;
  explainedCents: number;
}

const DifferenceSummary = ({ differenceCents, explainedCents }: DifferenceSummaryProps) => {
  const { t } = useTranslation('reconcile');
  const money = useMoney();
  const difference = money(fromCents(Math.abs(differenceCents)));
  const isExact = differenceCents > 0 && explainedCents === differenceCents;

  const describe = () => {
    if (differenceCents < 0) {
      return t('results.bankMore', { difference });
    }

    if (isExact) {
      return t('results.exact', { amount: difference });
    }

    return explainedCents === 0
      ? t('results.none', { difference })
      : t('results.partial', { explained: money(fromCents(explainedCents)), difference });
  };

  return (
    <IconText
      icon={isExact && <CheckIcon fontSize="small" />}
      variant="body2"
      color={isExact ? 'success.main' : 'text.secondary'}
      aria-live="polite"
    >
      {describe()}
    </IconText>
  );
};

export default DifferenceSummary;
