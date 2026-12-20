import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Button, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface BackButtonProps {
  goBack: () => void;
}

const BackButton = ({ goBack }: BackButtonProps) => {
  const { t } = useTranslation('reconcile');
  const isRtl = useTheme().direction === 'rtl';

  return (
    <Button
      size="small"
      color="inherit"
      onClick={goBack}
      startIcon={<ArrowBackIcon sx={{ transform: isRtl ? 'scaleX(-1)' : 'none' }} />}
      sx={{ alignSelf: 'flex-start' }}
    >
      {t('ui.back')}
    </Button>
  );
};

export default BackButton;
