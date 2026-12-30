import { getWrapSeason } from '@lyra/shared';
import CloseIcon from '@mui/icons-material/Close';
import { Box, Button, Collapse, IconButton, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

import { WRAP_COLORS } from '@/components/features/yearWrap/styles';
import { ROUTES } from '@/constants/Routes';
import { useYearWrap } from '@/hooks/entities/useYearWrap';
import Firework from '@/pages/Overview/YearWrapBanner/Firework';
import {
  ENTRANCE_MS,
  getActionStyle,
  getBannerStyle,
  getDismissStyle,
  getEntranceStyle,
  getTitleStyle,
  getYearStyle,
} from '@/pages/Overview/YearWrapBanner/styles';
import { useOpenYearWrap } from '@/providers/YearWrapProvider';
import { getIsraelToday } from '@/utils/israelToday';

const DISMISSED_YEAR_KEY = 'lyra_year_wrap_dismissed';

// Lyra-only: MyUI has no banner, and this one wears the look of the wrap it opens.
const YearWrapBanner = () => {
  const { t } = useTranslation('yearWrap');
  const { year, isOpen: isSeason } = getWrapSeason(getIsraelToday());
  const [isDismissed, setIsDismissed] = useState(
    () => localStorage.getItem(DISMISSED_YEAR_KEY) === String(year)
  );
  const [isLeaving, setIsLeaving] = useState(false);
  const openYearWrap = useOpenYearWrap();
  const { data } = useYearWrap(year, isSeason && !isDismissed);

  if (!isSeason || isDismissed || !data) {
    return null;
  }

  const isReady = data.wrap.kind === 'ready';

  const dismiss = () => {
    localStorage.setItem(DISMISSED_YEAR_KEY, String(year));
    setIsLeaving(true);
  };

  return (
    <Collapse
      in={!isLeaving}
      appear
      timeout={ENTRANCE_MS}
      onExited={() => setIsDismissed(true)}
      sx={getEntranceStyle(isLeaving)}
    >
      <Row sx={getBannerStyle()}>
        <Firework
          color={WRAP_COLORS.fact}
          size={190}
          delay={0.3}
          sx={{ insetInlineStart: { xs: -84, md: '9%' }, top: -46 }}
        />
        <Firework
          color={WRAP_COLORS.accentText}
          size={150}
          delay={0.65}
          sx={{ insetInlineEnd: { xs: -44, md: '12%' }, bottom: -52 }}
        />
        <Typography sx={getTitleStyle(isReady)}>
          <Trans
            t={t}
            i18nKey={isReady ? 'app.bannerReady' : 'app.bannerNotEnough'}
            values={{ year }}
            components={{ year: <Box component="span" sx={getYearStyle()} /> }}
          />
        </Typography>
        {isReady ? (
          <Button onClick={() => openYearWrap(year, 'banner')} sx={getActionStyle()}>
            {t('app.bannerReadyLink')}
          </Button>
        ) : (
          <Button component={RouterLink} to={ROUTES.YEAR_WRAP_URL} sx={getActionStyle()}>
            {t('app.bannerNotEnoughLink')}
          </Button>
        )}
        <IconButton
          size="small"
          onClick={dismiss}
          aria-label={t('app.bannerDismiss')}
          sx={getDismissStyle()}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Row>
    </Collapse>
  );
};

export default YearWrapBanner;
