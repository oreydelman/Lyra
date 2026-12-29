import { getWrapSeason } from '@lyra/shared';
import CloseIcon from '@mui/icons-material/Close';
import { alpha, IconButton, Link, Theme, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

import WrapPlayer from '@/components/features/yearWrap/WrapPlayer';
import { ROUTES } from '@/constants/Routes';
import { useOpen } from '@/hooks/common/useOpen';
import { useYearWrap } from '@/hooks/entities/useYearWrap';
import { getIsraelToday } from '@/utils/israelToday';

const DISMISSED_YEAR_KEY = 'lyra_year_wrap_dismissed';

const YearWrapBanner = () => {
  const { t } = useTranslation('yearWrap');
  const { year, isOpen: isSeason } = getWrapSeason(getIsraelToday());
  const [isDismissed, setIsDismissed] = useState(
    () => localStorage.getItem(DISMISSED_YEAR_KEY) === String(year)
  );
  const [isPlaying, play, stop] = useOpen();
  const { data } = useYearWrap(year, isSeason && !isDismissed);

  if (!isSeason || isDismissed || !data) {
    return null;
  }

  const { wrap } = data;

  const dismiss = () => {
    localStorage.setItem(DISMISSED_YEAR_KEY, String(year));
    setIsDismissed(true);
  };

  return (
    <>
      <Row
        sx={{
          borderRadius: 2,
          py: { xs: 2, sm: 1.5 },
          px: { xs: 2, sm: 2.5 },
          bgcolor: (theme: Theme) => alpha(theme.palette.primary.main, 0.06),
          border: '1px solid',
          borderColor: (theme: Theme) => alpha(theme.palette.primary.main, 0.15),
          alignItems: 'flex-start',
          gap: 1.5,
        }}
      >
        <Typography fontWeight={600} sx={{ flex: 1, minWidth: 0 }}>
          {wrap.kind === 'ready'
            ? t('app.bannerReady', { year })
            : t('app.bannerNotEnough', { year })}{' '}
          {wrap.kind === 'ready' ? (
            <Link
              component="button"
              type="button"
              onClick={play}
              underline="hover"
              sx={{ font: 'inherit', fontWeight: 700, verticalAlign: 'baseline' }}
            >
              {t('app.bannerReadyLink')}
            </Link>
          ) : (
            <Link
              component={RouterLink}
              to={ROUTES.YEAR_WRAP_URL}
              underline="hover"
              fontWeight={700}
            >
              {t('app.bannerNotEnoughLink')}
            </Link>
          )}
        </Typography>
        <IconButton
          size="small"
          onClick={dismiss}
          aria-label={t('app.bannerDismiss')}
          sx={{
            color: 'text.secondary',
            flexShrink: 0,
            mt: -0.5,
            '&:hover': { color: 'text.primary' },
          }}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Row>
      {wrap.kind === 'ready' && <WrapPlayer wrap={wrap} isOpen={isPlaying} close={stop} />}
    </>
  );
};

export default YearWrapBanner;
