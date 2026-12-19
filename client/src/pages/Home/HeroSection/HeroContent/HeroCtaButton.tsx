import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Button, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '@/constants/Routes';
import { getHeroCtaStyle } from '@/pages/Home/HeroSection/styles';

const HeroCtaButton = () => {
  const { t, i18n } = useTranslation('home');
  const theme = useTheme();
  const ArrowIcon = i18n.dir() === 'rtl' ? ArrowBackIcon : ArrowForwardIcon;

  return (
    <Button
      variant="contained"
      size="large"
      component="a"
      href={ROUTES.LOGIN_URL}
      endIcon={<ArrowIcon />}
      sx={getHeroCtaStyle(theme)}
    >
      {t('landing.hero.ctaPrimary')}
    </Button>
  );
};

export default HeroCtaButton;
