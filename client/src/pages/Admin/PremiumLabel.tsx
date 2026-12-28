import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

const PremiumLabel = () => {
  const { t } = useTranslation('admin');

  return (
    <Typography
      component="span"
      sx={{ fontSize: 12.5, fontWeight: 600, color: 'primary.main', flexShrink: 0 }}
    >
      {t('userPreview.premium')}
    </Typography>
  );
};

export default PremiumLabel;
