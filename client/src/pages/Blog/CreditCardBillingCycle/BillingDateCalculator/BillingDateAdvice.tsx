import { BillingDateResult } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getAdviceStyle } from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator/styles';
import { formatCurrency } from '@/utils/currency';

interface BillingDateAdviceProps {
  result: BillingDateResult;
  salaryDay: number;
}

const BillingDateAdvice = ({ result, salaryDay }: BillingDateAdviceProps) => {
  const { t } = useTranslation('calculators');

  const { current, currentFit, recommended, recommendedWithoutTwentieth: fallback } = result;
  const isBest = currentFit === 'best';
  const needsFallback = fallback.day !== recommended.day && fallback.day !== current.day;
  const missingAmount = Math.max(-recommended.lowestBalance.amount, 0);

  const notes = [
    currentFit === 'fine' && t('billingDate.advice.fine'),
    needsFallback && t('billingDate.advice.fallback', { day: fallback.day }),
    missingAmount > 0 &&
      t('billingDate.advice.missing', { amount: formatCurrency(missingAmount, 'ILS') }),
    !isBest && t('billingDate.advice.switchMonth'),
  ].filter((note): note is string => Boolean(note));

  return (
    <Column spacing={0.5} sx={getAdviceStyle()}>
      <Typography sx={{ fontWeight: 700, color: 'text.primary' }}>
        {isBest
          ? t('billingDate.advice.best')
          : t('billingDate.advice.recommended', { salaryDay, day: recommended.day })}
      </Typography>
      {notes.map(note => (
        <Typography key={note} variant="body2" color="text.secondary">
          {note}
        </Typography>
      ))}
    </Column>
  );
};

export default BillingDateAdvice;
