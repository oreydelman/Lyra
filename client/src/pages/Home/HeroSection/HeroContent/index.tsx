import { Box, Typography, useTheme } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import HeroCtaButton from '@/pages/Home/HeroSection/HeroContent/HeroCtaButton';
import HowItWorksLink from '@/pages/Home/HeroSection/HeroContent/HowItWorksLink';
import {
  getContentStyle,
  getCtaRowStyle,
  getHeadlineAccentStyle,
  getHeadlineStyle,
  getSublineStyle,
  getTrustLineStyle,
} from '@/pages/Home/HeroSection/styles';

// No entrance animation: the text is the LCP and must be readable in the prerendered HTML.
const HeroContent = () => {
  const { t, i18n } = useTranslation('home');
  const theme = useTheme();
  const isSingleLine = i18n.dir() === 'rtl';

  return (
    <Column sx={getContentStyle}>
      <Typography variant="h1" sx={getHeadlineStyle(isSingleLine)}>
        {t('landing.hero.headlineLead')}{' '}
        <Box component="span" sx={getHeadlineAccentStyle(theme, isSingleLine)}>
          {t('landing.hero.headlineAccent')}
        </Box>
      </Typography>
      <Typography component="p" sx={getSublineStyle}>
        {t('landing.hero.subheadline')}
      </Typography>
      <Row sx={getCtaRowStyle}>
        <HeroCtaButton />
        <HowItWorksLink />
      </Row>
      <Typography sx={getTrustLineStyle}>{t('landing.hero.trustLine')}</Typography>
    </Column>
  );
};

export default HeroContent;
