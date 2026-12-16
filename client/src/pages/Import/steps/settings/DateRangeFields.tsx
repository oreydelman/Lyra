import { Grid, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { RHFDatePicker } from '@/components/shared/inputs/RHFDatePicker';
import Column from '@/components/shared/layout/containers/Column';

const DateRangeFields = () => {
  const { t } = useTranslation('transactions');

  return (
    <Column spacing={1.5}>
      <Typography variant="body2" color="text.secondary">
        {t('importWizard.settings.dateFilterLabel')}
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <RHFDatePicker name="dateFrom" label={t('importWizard.settings.from')} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <RHFDatePicker name="dateTo" label={t('importWizard.settings.to')} />
        </Grid>
      </Grid>
    </Column>
  );
};

export default DateRangeFields;
