import { Button } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '@/constants/Routes';
import { useSignupHref } from '@/hooks/analytics/useSignupHref';
import { useIsMobile } from '@/hooks/common/useIsMobile';
import { useAuth } from '@/providers/AuthProvider';

const pillStyle = { borderRadius: '100px', px: { xs: 2, sm: 3 }, whiteSpace: 'nowrap' };

const LandingAccountButtons = () => {
  const { t } = useTranslation('home');
  const { user } = useAuth();
  const buildSignupHref = useSignupHref();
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
        href={buildSignupHref(ROUTES.LOGIN_URL)}
        sx={pillStyle}
      >
        {t('navLogin')}
      </Button>
      {!isMobile && (
        <Button
          variant="contained"
          href={buildSignupHref(ROUTES.SIGNUP_URL)}
          sx={pillStyle}
        >
          {t('navSignup')}
        </Button>
      )}
    </Row>
  );
};

export default LandingAccountButtons;
