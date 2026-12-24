import { Grid, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import AmountVariesCheckbox from '@/pages/Transactions/components/TransactionForm/AmountVariesCheckbox';
import EndDateField from '@/pages/Transactions/components/TransactionForm/EndDateField';
import FrequencySelect from '@/pages/Transactions/components/TransactionForm/FrequencySelect';
import { useAmountVaries } from '@/pages/Transactions/components/TransactionForm/useAmountVaries';

const FixedDetails = () => {
  const { t } = useTranslation('transactions');
  const { isOffered, isOn, toggle } = useAmountVaries();

  return (
    <>
      <Grid container spacing={1}>
        <Grid size={6}>
          <FrequencySelect />
        </Grid>
        <Grid size={6}>
          <EndDateField />
        </Grid>
      </Grid>
      {isOffered && <AmountVariesCheckbox isChecked={isOn} onToggle={toggle} />}
      {!isOffered && isOn && (
        <Typography variant="caption" color="text.secondary">
          {t('fixedExpense.estimatedAmountHint')}
        </Typography>
      )}
    </>
  );
};

export default FixedDetails;
