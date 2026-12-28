import CloudOffIcon from '@mui/icons-material/CloudOff';
import { Avatar, Button, CircularProgress, Typography } from '@mui/material';
import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getMainActionStyle, getStepFooterStyle, getStepScrollStyle } from './styles';

interface OnboardingLoadErrorProps {
  onRetry: () => void;
  onSkip: () => void;
  isRetrying: boolean;
}

const OnboardingLoadError = ({ onRetry, onSkip, isRetrying }: OnboardingLoadErrorProps) => {
  const { t } = useTranslation('user');

  return (
    <>
      <ScrollableColumn sx={getStepScrollStyle}>
        <Column spacing={2} alignItems="center" textAlign="center" role="alert" m="auto">
          <Avatar sx={{ width: 64, height: 64, bgcolor: 'action.hover', color: 'text.secondary' }}>
            <CloudOffIcon />
          </Avatar>
          <Typography variant="h6" component="h2" fontWeight={700}>
            {t('onboarding.loadError.title')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('onboarding.loadError.body')}
          </Typography>
        </Column>
      </ScrollableColumn>
      <Column spacing={1} sx={getStepFooterStyle}>
        <Button
          variant="contained"
          fullWidth
          onClick={onRetry}
          disabled={isRetrying}
          sx={getMainActionStyle}
        >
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
    </>
  );
};

export default OnboardingLoadError;
