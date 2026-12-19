import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { DEMO_COLORS } from '@/pages/Home/HeroSection/HeroPhone/demoColors';
import { FINAL_BALANCE } from '@/pages/Home/HeroSection/HeroPhone/demoTimeline';
import {
  getStripAmountStyle,
  getStripLabelStyle,
  getStripStyle,
} from '@/pages/Home/HeroSection/HeroPhone/styles';

interface LyraStripProps {
  isFinished: boolean;
}

const LyraStrip = ({ isFinished }: LyraStripProps) => {
  const { t } = useTranslation('home');
  const labelKey = isFinished ? 'landing.hero.phone.lyraStripEnd' : 'landing.hero.phone.lyraStrip';

  return (
    <Row alignItems="center" justifyContent="space-between" spacing={1} sx={getStripStyle}>
      <Typography key={labelKey} sx={getStripLabelStyle}>
        {t(labelKey)}
      </Typography>
      <CurrencyText value={FINAL_BALANCE} currency="ILS" color={DEMO_COLORS.red} sx={getStripAmountStyle} />
    </Row>
  );
};

export default LyraStrip;
