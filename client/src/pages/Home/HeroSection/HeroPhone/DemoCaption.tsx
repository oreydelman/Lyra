import ReplayIcon from '@mui/icons-material/Replay';
import { IconButton, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import {
  getCaptionRowStyle,
  getCaptionStyle,
  getCaptionTextStyle,
  getReplayButtonStyle,
} from '@/pages/Home/HeroSection/HeroPhone/styles';

interface DemoCaptionProps {
  canReplay: boolean;
  replay: () => void;
}

const DemoCaption = ({ canReplay, replay }: DemoCaptionProps) => {
  const { t } = useTranslation('home');

  return (
    <Row sx={getCaptionRowStyle}>
      <Row sx={getCaptionStyle}>
        {canReplay && (
          <IconButton size="small" aria-label={t('landing.hero.phone.replay')} onClick={replay} sx={getReplayButtonStyle}>
            <ReplayIcon fontSize="inherit" />
          </IconButton>
        )}
        <Typography sx={getCaptionTextStyle}>{t('landing.hero.phone.example')}</Typography>
      </Row>
    </Row>
  );
};

export default DemoCaption;
