import { Link } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { BrandLogo } from '@oreydelman/myui/shell';
import { useTranslation } from 'react-i18next';

import lyraIcon from '@/assets/lyraIcon.webp';
import AppearanceSettings from '@/components/shared/layout/NavBar/AppearanceSettings';
import NavBarContainer from '@/components/shared/layout/NavBar/NavBarContainer';
import { ROUTES } from '@/constants/Routes';
import { useIsMobile } from '@/hooks/common/useIsMobile';
import LandingAccountButtons from '@/pages/Home/LandingAccountButtons';

const LandingNavbar = () => {
  const { t } = useTranslation('home');
  const isMobile = useIsMobile();

  return (
    <NavBarContainer sx={{ justifyContent: 'space-between' }}>
      <Link
        href={ROUTES.HOME_URL}
        aria-label={t('landing.a11y.logoAlt')}
        sx={{
          textDecoration: 'none',
          cursor: 'pointer',
          transition: 'opacity 0.2s ease',
          '&:hover': { opacity: 0.8 },
        }}
      >
        <BrandLogo icon={lyraIcon} name="Lyra" showWordmark={!isMobile} />
      </Link>
      <Row
        alignItems="center"
        spacing={{ xs: 1, sm: 4 }}
        component="nav"
        aria-label={t('sidebar:a11y.mainNavigation')}
      >
        <AppearanceSettings />
        <LandingAccountButtons />
      </Row>
    </NavBarContainer>
  );
};

export default LandingNavbar;
