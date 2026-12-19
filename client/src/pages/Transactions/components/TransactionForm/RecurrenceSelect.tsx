import { Grid } from '@mui/material';
import { RHFSelect } from '@oreydelman/myui/inputs';
import { useTranslation } from 'react-i18next';


interface RecurrenceSelectProps {
  smSize?: number;
}

const RecurrenceSelect = ({ smSize = 6 }: RecurrenceSelectProps) => {
  const { t } = useTranslation('transactions');

  return (
    <Grid size={{ xs: 12, sm: smSize }}>
      <RHFSelect
        name="recurrence"
        label={t('fields.recurrence')}
        required
        options={[
          { value: 'None', label: t('recurrence.none') },
          { value: 'Monthly', label: t('recurrence.monthly') },
          { value: 'Yearly', label: t('recurrence.yearly') },
        ]}
      />
    </Grid>
  );
};

export default RecurrenceSelect;
