import { Box, Button, Dialog, Typography, useMediaQuery } from '@mui/material';
import { ThemeProvider, useTheme } from '@mui/material/styles';
import { createAppTheme, defaultBrand } from '@oreydelman/myui/theme';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import PremiumGiftCard from '@/components/features/premium/PremiumGiftCard';
import SlideToUnlock from '@/components/features/premium/SlideToUnlock';
import {
  getColumnStyle,
  getEyebrowStyle,
  getScreenStyle,
  getStartButtonStyle,
} from '@/components/features/premium/styles';
import Column from '@/components/shared/layout/containers/Column';
import { useConfetti } from '@/hooks/premium/useConfetti';
import { useGiftFont } from '@/hooks/premium/useGiftFont';

interface PremiumGiftScreenProps {
  complete: () => void;
}

const BUTTON_DELAY_MS = 700;
const FAREWELL_MS = 900;

// Not a MyUI dialog: this blocks the app until finished, so it has no title bar or close button.
const PremiumGiftScreen = ({ complete }: PremiumGiftScreenProps) => {
  const { t } = useTranslation('user');
  const { direction } = useTheme();
  const theme = useMemo(() => createAppTheme(defaultBrand, 'dark', { direction }), [direction]);
  const isStill = useMediaQuery('(prefers-reduced-motion: reduce)', { noSsr: true });
  const { canvasRef, celebrateUnlock, celebrateStart } = useConfetti(theme, isStill);
  const cardAreaRef = useRef<HTMLDivElement>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isButtonShown, setIsButtonShown] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  useGiftFont();

  useEffect(() => {
    if (!isUnlocked) {
      return;
    }

    const timer = setTimeout(() => setIsButtonShown(true), BUTTON_DELAY_MS);

    return () => clearTimeout(timer);
  }, [isUnlocked]);

  useEffect(() => {
    if (!isLeaving) {
      return;
    }

    const timer = setTimeout(complete, isStill ? 0 : FAREWELL_MS);

    return () => clearTimeout(timer);
  }, [isLeaving]);

  const unlockGift = () => {
    setIsUnlocked(true);
    celebrateUnlock(cardAreaRef.current);
  };

  const startUsingPremium = () => {
    celebrateStart();
    setIsLeaving(true);
  };

  return (
    <ThemeProvider theme={theme}>
      <Dialog
        open
        fullScreen
        aria-labelledby="premium-gift-title"
        sx={{ zIndex: theme.zIndex.tooltip + 1 }}
        slotProps={{ paper: { sx: getScreenStyle(theme, isUnlocked) } }}
      >
        <Column sx={getColumnStyle(isStill)}>
          <Typography sx={getEyebrowStyle(theme)}>{t('premium.gift.eyebrow')}</Typography>
          <Box ref={cardAreaRef} sx={{ width: '100%' }}>
            <PremiumGiftCard isUnlocked={isUnlocked} isStill={isStill} />
          </Box>
          <Typography id="premium-gift-title" component="h1" fontSize={25} fontWeight={800}>
            {t(isUnlocked ? 'premium.gift.titleUnlocked' : 'premium.gift.title')}
          </Typography>
          <Typography
            aria-live="polite"
            color="text.secondary"
            fontSize={15}
            sx={{ maxWidth: 320, minHeight: 46, mt: 1.25, mb: 3.25 }}
          >
            {t(isUnlocked ? 'premium.gift.lineUnlocked' : 'premium.gift.line')}
          </Typography>
          {isButtonShown ? (
            <Button
              fullWidth
              autoFocus
              variant="contained"
              disabled={isLeaving}
              onClick={startUsingPremium}
              sx={getStartButtonStyle()}
            >
              {t('premium.gift.start')}
            </Button>
          ) : (
            <SlideToUnlock unlock={unlockGift} isStill={isStill} />
          )}
          <Typography color="text.disabled" fontSize={12.5} mt={1.75}>
            {t('premium.gift.footer')}
          </Typography>
        </Column>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        />
      </Dialog>
    </ThemeProvider>
  );
};

export default PremiumGiftScreen;
