import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Button, IconButton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/providers/AuthProvider';

interface OnboardingTopBarProps {
  onBack?: () => void;
}

// Every onboarding step can be left: a person stuck here must always be able to log out.
const OnboardingTopBar = ({ onBack }: OnboardingTopBarProps) => {
  const { t, i18n } = useTranslation('user');
  const { logout } = useAuth();
  const isRtl = i18n.dir() === 'rtl';

  return (
    <Row alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0, minHeight: 48, px: 1.5, pt: 1 }}>
      {onBack ? (
        <IconButton onClick={onBack} aria-label={t('onboarding.back')}>
          {isRtl ? <ArrowForwardIcon /> : <ArrowBackIcon />}
        </IconButton>
      ) : (
        <span />
      )}
      <Button variant="text" size="small" onClick={logout} sx={{ color: 'text.secondary' }}>
        {t('onboarding.logout')}
      </Button>
    </Row>
  );
};

export default OnboardingTopBar;
