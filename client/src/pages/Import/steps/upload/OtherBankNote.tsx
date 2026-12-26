import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

const OtherBankNote = () => {
  const { t } = useTranslation('transactions');

  return (
    <Column spacing={0.5}>
      <Typography variant="body2" fontWeight={600}>
        {t('importWizard.upload.otherBank.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {t('importWizard.upload.otherBank.text')}
      </Typography>
    </Column>
  );
};

export default OtherBankNote;
