import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Button, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { getHeroCtaStyle } from '@/pages/Home/HeroSection/styles';
import { useStartCta } from '@/pages/Home/useStartCta';

const HeroCtaButton = () => {
  const { i18n } = useTranslation('home');
  const cta = useStartCta('landing.hero.ctaPrimary');
  const theme = useTheme();
  const ArrowIcon = i18n.dir() === 'rtl' ? ArrowBackIcon : ArrowForwardIcon;

  return (
    <Button
      variant="contained"
      size="large"
      component="a"
      href={cta.href}
      endIcon={<ArrowIcon />}
      sx={getHeroCtaStyle(theme)}
    >
      {cta.label}
    </Button>
  );
};

export default HeroCtaButton;
