import { BILLING_DAYS } from '@lyra/shared';
import { Card, CardContent } from '@mui/material';
import { RHFSelect, RHFToggleGroup, TextInput } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import FieldGrid from '@/pages/Calculators/components/FieldGrid';

const DAYS_OF_MONTH = Array.from({ length: 31 }, (_, index) => ({
  value: index + 1,
  label: String(index + 1),
}));

const CHARGE_DAYS = BILLING_DAYS.map(day => ({ value: String(day), label: String(day) }));

const BillingDateForm = () => {
  const { t } = useTranslation('calculators');

  return (
    <Card sx={{ borderRadius: 2 }}>
      <CardContent>
        <Column spacing={2}>
          <FieldGrid keepColumnsOnMobile>
            <RHFSelect
              name="salaryDay"
              label={t('billingDate.salaryDay')}
              options={DAYS_OF_MONTH}
            />
            <TextInput
              name="salaryAmount"
              label={t('billingDate.salaryAmount')}
              type="number"
              min={0}
              thousandSeparators
            />
          </FieldGrid>
          <RHFToggleGroup
            name="chargeDay"
            label={t('billingDate.chargeDay')}
            options={CHARGE_DAYS}
          />
          <FieldGrid keepColumnsOnMobile>
            <TextInput
              name="chargeAmount"
              label={t('billingDate.chargeAmount')}
              type="number"
              min={0}
              thousandSeparators
            />
            <TextInput
              name="openingBalance"
              label={t('billingDate.openingBalance')}
              type="number"
              thousandSeparators
            />
            <RHFSelect name="rentDay" label={t('billingDate.rentDay')} options={DAYS_OF_MONTH} />
            <TextInput
              name="rentAmount"
              label={t('billingDate.rentAmount')}
              type="number"
              min={0}
              thousandSeparators
            />
          </FieldGrid>
        </Column>
      </CardContent>
    </Card>
  );
};

export default BillingDateForm;
