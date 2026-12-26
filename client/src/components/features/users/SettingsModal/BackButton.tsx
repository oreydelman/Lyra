import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { IconButton, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';

// MyUI's web package has no page header or back button of its own.
const BackButton = ({ goBack }: { goBack: () => void }) => {
  const { t } = useTranslation('user');
  const { direction } = useTheme();
  const Icon = direction === 'rtl' ? ArrowForwardIcon : ArrowBackIcon;

  return (
    <IconButton onClick={goBack} aria-label={t('settingsModal.back')}>
      <Icon />
    </IconButton>
  );
};

export default BackButton;
