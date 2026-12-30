import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CtaButton from '@/pages/Home/HeroSection/HeroContent/CtaButton';
import { bodyTextSx } from '@/pages/PublicCalculators/styles';

const WrapSignup = () => {
  const { t } = useTranslation('yearWrap');

  return (
    <Column component="section" alignItems="center" spacing={2} sx={{ py: { xs: 3, md: 5 } }}>
      <Typography sx={{ ...bodyTextSx, textAlign: 'center' }}>{t('page.signup')}</Typography>
      <CtaButton labelKey="ctaBottom" />
    </Column>
  );
};

export default WrapSignup;
