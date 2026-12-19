import { Box, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { FINAL_BALANCE } from '@/pages/Home/HeroSection/HeroPhone/demoTimeline';
import { formatDemoBalance, type HeroNodeBinders } from '@/pages/Home/HeroSection/HeroPhone/heroNodes';
import {
  getBalanceCardStyle,
  getBalanceGreenGlowStyle,
  getBalanceLabelStyle,
  getBalanceRedGlowStyle,
  getBalanceShakeStyle,
  getBalanceValueStyle,
} from '@/pages/Home/HeroSection/HeroPhone/styles';

interface BalanceCardProps {
  bindNode: HeroNodeBinders['bindNode'];
}

// The number is formatted here rather than with CurrencyText because the playback rewrites
// its text every frame while the balance counts.
const BalanceCard = ({ bindNode }: BalanceCardProps) => {
  const { t } = useTranslation('home');

  return (
    <Column sx={getBalanceCardStyle}>
      <Box ref={bindNode('balanceGreenGlow')} aria-hidden="true" sx={getBalanceGreenGlowStyle} />
      <Box ref={bindNode('balanceRedGlow')} aria-hidden="true" sx={getBalanceRedGlowStyle} />
      <Typography sx={getBalanceLabelStyle}>{t('landing.hero.phone.balanceLabel')}</Typography>
      <Box ref={bindNode('balanceShake')} sx={getBalanceShakeStyle}>
        <Typography ref={bindNode('balanceValue')} component="bdi" dir="ltr" sx={getBalanceValueStyle}>
          {formatDemoBalance(FINAL_BALANCE)}
        </Typography>
      </Box>
    </Column>
  );
};

export default BalanceCard;
