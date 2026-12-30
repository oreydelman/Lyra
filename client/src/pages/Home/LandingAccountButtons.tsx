import { Button } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

import { ROUTES } from '@/constants/Routes';
import { useIsMobile } from '@/hooks/common/useIsMobile';
import { useAuth } from '@/providers/AuthProvider';
import { addSignupSource } from '@/utils/signupSource';

const pillStyle = { borderRadius: '100px', px: { xs: 2, sm: 3 }, whiteSpace: 'nowrap' };

const LandingAccountButtons = () => {
  const { t } = useTranslation('home');
  const { user } = useAuth();
  const { pathname } = useLocation();
  const isMobile = useIsMobile();

  if (user) {
    return (
      <Button variant="outlined" href={ROUTES.OVERVIEW_URL} sx={pillStyle}>
        {t('goToApp')}
      </Button>
    );
  }

  return (
    <Row spacing={1}>
      <Button
        variant={isMobile ? 'outlined' : 'text'}
        href={addSignupSource(ROUTES.LOGIN_URL, pathname)}
        sx={pillStyle}
      >
        {t('navLogin')}
      </Button>
      {!isMobile && (
        <Button
          variant="contained"
          href={addSignupSource(ROUTES.SIGNUP_URL, pathname)}
          sx={pillStyle}
        >
          {t('navSignup')}
        </Button>
      )}
    </Row>
  );
};

export default LandingAccountButtons;
