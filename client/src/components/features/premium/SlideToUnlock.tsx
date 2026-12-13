import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import {
  getFillStyle,
  getHintStyle,
  getThumbStyle,
  getTrackStyle,
  THUMB_INSET,
  THUMB_SIZE,
} from '@/components/features/premium/styles';
import { useSlideToUnlock } from '@/hooks/premium/useSlideToUnlock';

interface SlideToUnlockProps {
  unlock: () => void;
  isStill: boolean;
}

// MyUI has no slide to unlock control.
const SlideToUnlock = ({ unlock, isStill }: SlideToUnlockProps) => {
  const { t } = useTranslation('user');
  const theme = useTheme();
  const isRtl = theme.direction === 'rtl';
  const slider = useSlideToUnlock({ unlock, isRtl });
  const ArrowIcon = isRtl ? ChevronLeftIcon : ChevronRightIcon;
  const offset = isRtl ? -slider.position : slider.position;

  return (
    <Box ref={slider.trackRef} sx={getTrackStyle(theme)}>
      <Box
        sx={getFillStyle(theme, slider.isDragging)}
        style={{ width: slider.position ? slider.position + THUMB_SIZE + THUMB_INSET : 0 }}
      />
      <Typography aria-hidden sx={getHintStyle(theme, isStill)}>
        {t('premium.gift.hint')}
      </Typography>
      <Box
        role="slider"
        tabIndex={0}
        aria-label={t('premium.gift.sliderLabel')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={slider.percent}
        sx={getThumbStyle(theme, slider.isDragging, isStill)}
        style={{ transform: `translateX(${offset}px)` }}
        {...slider.thumbHandlers}
      >
        <ArrowIcon />
      </Box>
    </Box>
  );
};

export default SlideToUnlock;
