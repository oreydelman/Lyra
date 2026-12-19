import { SxProps } from '@mui/material';
import { alpha, darken, lighten, Theme } from '@mui/material/styles';

const CARD_ASPECT_RATIO = 1.586;
const CARD_STRIP_HEIGHT = 56;
const CARD_HEIGHT_PERCENT = 100 / CARD_ASPECT_RATIO;

export const CARD_HEADER_HEIGHT = 28;

export type CardTone = 'primary' | 'neutral';

interface CardSurfaceOptions {
  tone: CardTone;
  isFront: boolean;
  zIndex: number;
  isClickable: boolean;
}

export const getCardStackStyle = () => ({
  width: '100%',
  isolation: 'isolate',
  flexDirection: 'column-reverse',
});

export const getCardChipStyle = () => ({ flexShrink: 0 });

export const getCardCaptionStyle = () => (theme: Theme) => ({
  position: 'relative',
  color: alpha(theme.palette.common.white, 0.72),
  maxWidth: 'calc(100% - 52px)',
});

export const getCardActionStyle = () => (theme: Theme) => ({
  display: 'flex',
  alignItems: 'center',
  height: CARD_HEADER_HEIGHT,
  flexShrink: 0,
  // The surface is dark in every color mode, so controls on it must be light.
  '& .MuiIconButton-root': {
    color: alpha(theme.palette.common.white, 0.85),
    borderColor: alpha(theme.palette.common.white, 0.22),
  },
});

export const getCardChipGlyphStyle = () => (theme: Theme) => ({
  width: 32,
  height: 24,
  borderRadius: '6px',
  background: `linear-gradient(135deg, ${lighten(theme.palette.warning.light, 0.5)}, ${darken(theme.palette.warning.main, 0.15)})`,
  boxShadow: `inset 0 0 0 1px ${alpha(theme.palette.common.black, 0.25)}`,
});

export const getCardContactlessStyle = () => (theme: Theme) => ({
  fontSize: 22,
  color: alpha(theme.palette.common.white, 0.75),
});

export const getCardFaceStyle = () => ({
  position: 'absolute',
  insetInline: 16,
  insetBlockStart: 40,
  insetBlockEnd: 12,
  justifyContent: 'space-between',
});

export const getCardDotGroupStyle = () => ({ display: 'flex', gap: '4px' });

export const getCardDotStyle = () => (theme: Theme) => ({
  width: 5,
  height: 5,
  borderRadius: '50%',
  backgroundColor: alpha(theme.palette.common.white, 0.8),
});

export const getCardDigitsStyle = () => (theme: Theme) => ({
  fontSize: '0.95rem',
  fontWeight: 600,
  letterSpacing: 2,
  lineHeight: 1,
  color: alpha(theme.palette.common.white, 0.9),
  textShadow: `0 1px 1px ${alpha(theme.palette.common.black, 0.5)}`,
});

export const getCardSurfaceStyle =
  ({ tone, isFront, zIndex, isClickable }: CardSurfaceOptions): SxProps<Theme> =>
  theme => {
    const isPrimary = tone === 'primary';
    const slate = theme.palette.grey[900];
    // The main card only hints at the theme purple; every other card stays a plain slate.
    const background = isPrimary
      ? `linear-gradient(140deg, ${theme.palette.grey[800]} 0%, ${darken(theme.palette.primary.main, 0.78)} 60%, ${slate} 100%)`
      : `linear-gradient(140deg, ${theme.palette.grey[800]} 0%, ${slate} 100%)`;
    const borderBase = isPrimary ? theme.palette.primary.light : theme.palette.grey[500];
    const glow = isPrimary ? alpha(theme.palette.primary.main, 0.05) : 'transparent';
    const shadow = alpha(theme.palette.common.black, 0.4);

    return {
      position: 'relative',
      zIndex,
      width: '100%',
      aspectRatio: String(CARD_ASPECT_RATIO),
      // Pulls this card down behind the one in front, leaving one strip showing.
      marginBottom: isFront ? 0 : `calc(${CARD_STRIP_HEIGHT}px - ${CARD_HEIGHT_PERCENT}%)`,
      px: 1.75,
      pt: 1,
      color: theme.palette.common.white,
      background,
      border: '1px solid',
      borderColor: alpha(borderBase, isPrimary ? 0.3 : 0.22),
      borderRadius: '16px',
      boxShadow: [
        `0 -6px 14px ${shadow}`,
        `0 12px 24px ${shadow}`,
        `inset 0 1px 0 ${alpha(theme.palette.common.white, 0.14)}`,
        `0 0 26px ${glow}`,
      ].join(', '),
      transform: isFront ? 'perspective(900px) rotateX(2.5deg)' : undefined,
      transformOrigin: 'center bottom',
      transition: 'transform 200ms ease',
      '@media (hover: hover)': isFront
        ? undefined
        : { '&:hover': { transform: 'translateY(-8px)' } },
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      cursor: isClickable ? 'pointer' : 'default',
      '&::before': {
        content: '""',
        position: 'absolute',
        inset: 0,
        borderRadius: 'inherit',
        pointerEvents: 'none',
        background: `linear-gradient(115deg, transparent 32%, ${alpha(theme.palette.common.white, 0.1)} 47%, transparent 62%)`,
      },
      '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.light', outlineOffset: 2 },
    };
  };
