import { BillingDateResult } from '@lyra/shared';
import { Card, CardContent, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import BillingDateAdvice from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator/BillingDateAdvice';
import BillingDateOptionRow from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator/BillingDateOptionRow';
import { useSalaryRelationText } from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator/useSalaryRelationText';

interface BillingDateResultsProps {
  result: BillingDateResult;
  salaryDay: number;
}

const BillingDateResults = ({ result, salaryDay }: BillingDateResultsProps) => {
  const { t } = useTranslation('calculators');
  const getRelationText = useSalaryRelationText();

  const { current, recommended, options } = result;

  return (
    <Card sx={{ borderRadius: 2 }}>
      <CardContent>
        <Column spacing={2}>
          <Column spacing={0.5} aria-live="polite">
            <Typography component="p" variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
              {t('billingDate.headline', { relation: getRelationText(current.relation) })}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('billingDate.lowestBalance', { day: current.lowestBalance.day })}{' '}
              <CurrencyText
                value={current.lowestBalance.amount}
                currency="ILS"
                variant="body2"
                fontWeight={700}
                hasColor={current.lowestBalance.amount < 0}
              />
            </Typography>
          </Column>

          <BillingDateAdvice result={result} salaryDay={salaryDay} />

          <Column>
            <Row justifyContent="space-between" sx={{ pb: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                {t('billingDate.optionsTitle')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t('billingDate.optionsBalance')}
              </Typography>
            </Row>
            {options.map(option => (
              <BillingDateOptionRow
                key={option.day}
                option={option}
                isCurrent={option.day === current.day}
                isRecommended={option.day === recommended.day}
              />
            ))}
          </Column>

          <Typography variant="caption" color="text.secondary">
            {t('billingDate.disclaimer')}
          </Typography>
        </Column>
      </CardContent>
    </Card>
  );
};

export default BillingDateResults;
