import { BillingDateOption } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { getOptionRowStyle } from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator/styles';
import { useSalaryRelationText } from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator/useSalaryRelationText';

interface BillingDateOptionRowProps {
  option: BillingDateOption;
  isCurrent: boolean;
  isRecommended: boolean;
}

const BillingDateOptionRow = ({
  option,
  isCurrent,
  isRecommended,
}: BillingDateOptionRowProps) => {
  const { t } = useTranslation('calculators');
  const getRelationText = useSalaryRelationText();

  const tag = [
    isCurrent && t('billingDate.tagCurrent'),
    isRecommended && t('billingDate.tagRecommended'),
  ].find(Boolean);

  return (
    <Row alignItems="center" spacing={1.5} sx={getOptionRowStyle(isRecommended)}>
      <Typography sx={{ minWidth: 24, fontWeight: 700, color: 'text.primary' }}>
        {option.day}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ flex: 1, minWidth: 0 }}>
        {getRelationText(option.relation)}
        {tag && ` · ${tag}`}
      </Typography>
      <CurrencyText
        value={option.lowestBalance.amount}
        currency="ILS"
        variant="body2"
        fontWeight={600}
        hasColor={option.lowestBalance.amount < 0}
        sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
      />
    </Row>
  );
};

export default BillingDateOptionRow;
