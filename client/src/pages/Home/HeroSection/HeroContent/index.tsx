import { Box, Link, Typography, useTheme } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import HeroCtaButton from '@/pages/Home/HeroSection/HeroContent/HeroCtaButton';
import {
  getContentStyle,
  getCtaRowStyle,
  getHeadlineAccentStyle,
  getHeadlineStyle,
  getHowItWorksLinkStyle,
  getSublineStyle,
  getTrustLineStyle,
} from '@/pages/Home/HeroSection/styles';

const HOW_IT_WORKS_ANCHOR = '#how-it-works';

// No entrance animation: the text is the LCP and must be readable in the prerendered HTML.
const HeroContent = () => {
  const { t } = useTranslation('home');
  const theme = useTheme();

  return (
    <Column sx={getContentStyle}>
      <Typography variant="h1" sx={getHeadlineStyle}>
        {t('landing.hero.headlineLead')}{' '}
        <Box component="span" sx={getHeadlineAccentStyle(theme)}>
          {t('landing.hero.headlineAccent')}
        </Box>
      </Typography>
      <Typography component="p" sx={getSublineStyle}>
        {t('landing.hero.subheadline')}
      </Typography>
      <Row sx={getCtaRowStyle}>
        <HeroCtaButton />
        <Link href={HOW_IT_WORKS_ANCHOR} underline="always" sx={getHowItWorksLinkStyle}>
          {t('landing.hero.ctaSecondary')}
        </Link>
      </Row>
      <Typography sx={getTrustLineStyle}>{t('landing.hero.trustLine')}</Typography>
    </Column>
  );
};

export default HeroContent;
