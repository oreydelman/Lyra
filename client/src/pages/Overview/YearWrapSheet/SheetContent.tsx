import CloseIcon from '@mui/icons-material/Close';
import { Box, Button, IconButton, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { Trans, useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

import { WRAP_COLORS } from '@/components/features/yearWrap/styles';
import { ROUTES } from '@/constants/Routes';
import Firework from '@/pages/Overview/YearWrapSheet/Firework';
import {
  getActionStyle,
  getDismissStyle,
  getPlaceStyle,
  getSheetStyle,
  getTitleStyle,
  getYearStyle,
} from '@/pages/Overview/YearWrapSheet/styles';
import { useOpenYearWrap } from '@/providers/YearWrapProvider';

interface SheetContentProps {
  year: number;
  isReady: boolean;
  isOpen: boolean;
  close: () => void;
  dismiss: () => void;
  setIsHeld: (isHeld: boolean) => void;
}

// Lyra-only: MyUI has no top sheet, and this one wears the look of the wrap it opens.
const SheetContent = ({ year, isReady, isOpen, close, dismiss, setIsHeld }: SheetContentProps) => {
  const { t } = useTranslation('yearWrap');
  const openYearWrap = useOpenYearWrap();

  const openFromSheet = () => {
    close();
    void openYearWrap(year, 'banner');
  };

  return (
    <Box sx={getPlaceStyle()}>
      <Row
        inert={!isOpen}
        onMouseEnter={() => setIsHeld(true)}
        onMouseLeave={() => setIsHeld(false)}
        onFocus={() => setIsHeld(true)}
        onBlur={() => setIsHeld(false)}
        sx={getSheetStyle(isOpen)}
      >
        {isOpen && (
          <>
            <Firework
              color={WRAP_COLORS.fact}
              size={112}
              delay={0.35}
              sx={{ insetInlineStart: -46, top: -30 }}
            />
            <Firework
              color={WRAP_COLORS.accentText}
              size={96}
              delay={0.6}
              sx={{ insetInlineEnd: -22, bottom: -38 }}
            />
          </>
        )}
        <Typography sx={getTitleStyle(isReady)}>
          <Trans
            t={t}
            i18nKey={isReady ? 'app.bannerReady' : 'app.bannerNotEnough'}
            values={{ year }}
            components={{ year: <Box component="span" sx={getYearStyle()} /> }}
          />
        </Typography>
        {isReady ? (
          <Button onClick={openFromSheet} sx={getActionStyle()}>
            {t('app.bannerReadyLink')}
          </Button>
        ) : (
          <Button component={RouterLink} to={ROUTES.YEAR_WRAP_URL} sx={getActionStyle()}>
            {t('app.bannerNotEnoughLink')}
          </Button>
        )}
        <IconButton onClick={dismiss} aria-label={t('app.bannerDismiss')} sx={getDismissStyle()}>
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Row>
    </Box>
  );
};

export default SheetContent;
