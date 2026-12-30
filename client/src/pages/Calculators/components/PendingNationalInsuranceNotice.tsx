import { getLatestRates, isNationalInsurancePending } from '@lyra/shared';
import { Alert } from '@mui/material';
import { useTranslation } from 'react-i18next';

const PendingNationalInsuranceNotice = () => {
  const { t } = useTranslation('calculators');
  const rates = getLatestRates();

  if (!isNationalInsurancePending(rates)) {
    return null;
  }

  return (
    <Alert severity="info" sx={{ borderRadius: 2 }}>
      {t('pendingNationalInsurance', {
        year: rates.ratesYear,
        usedYear: rates.nationalInsurance.ratesYear,
      })}
    </Alert>
  );
};

export default PendingNationalInsuranceNotice;
