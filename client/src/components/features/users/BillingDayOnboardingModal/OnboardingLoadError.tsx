import CloudOffIcon from '@mui/icons-material/CloudOff';
import { Avatar, Button, CircularProgress, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';

interface OnboardingLoadErrorProps {
  onRetry: () => void;
  onSkip: () => void;
  isRetrying: boolean;
}

const OnboardingLoadError = ({ onRetry, onSkip, isRetrying }: OnboardingLoadErrorProps) => {
  const { t } = useTranslation('user');

  return (
    <Column spacing={2} alignItems="center" textAlign="center" role="alert">
      <Avatar sx={{ width: 64, height: 64, bgcolor: 'action.hover', color: 'text.secondary' }}>
        <CloudOffIcon />
      </Avatar>
      <Typography variant="h6" fontWeight={700}>
        {t('onboarding.loadError.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {t('onboarding.loadError.body')}
      </Typography>
      <Button variant="contained" fullWidth onClick={onRetry} disabled={isRetrying} sx={{ mt: 1 }}>
        {isRetrying ? (
          <CircularProgress size={22} color="inherit" />
        ) : (
          t('onboarding.loadError.retry')
        )}
      </Button>
      <Button variant="text" onClick={onSkip} sx={{ color: 'text.secondary' }}>
        {t('onboarding.loadError.skip')}
      </Button>
    </Column>
  );
};

export default OnboardingLoadError;
