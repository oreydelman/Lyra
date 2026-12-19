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

export const getCardChipGlyphStyle = () => (theme: Theme) => {
  const line = alpha(theme.palette.common.black, 0.32);

  return {
    position: 'relative',
    width: '13cqw',
    height: '10cqw',
    borderRadius: '1.6cqw',
    background: `linear-gradient(135deg, ${lighten(theme.palette.warning.light, 0.55)}, ${theme.palette.warning.main} 55%, ${darken(theme.palette.warning.main, 0.2)})`,
    boxShadow: `inset 0 0 0 1px ${alpha(theme.palette.common.black, 0.3)}`,
    // Contact pads: two lines each way and a rounded plate in the middle, like a real chip.
    backgroundImage: [
      `linear-gradient(${line}, ${line})`,
      `linear-gradient(${line}, ${line})`,
      `linear-gradient(${line}, ${line})`,
      `linear-gradient(${line}, ${line})`,
    ].join(', '),
    backgroundSize: '100% 1px, 100% 1px, 1px 100%, 1px 100%',
    backgroundPosition: '0 33%, 0 67%, 33% 0, 67% 0',
    backgroundRepeat: 'no-repeat',
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: '24% 33%',
      borderRadius: '30%',
      border: `1px solid ${line}`,
      background: `linear-gradient(135deg, ${lighten(theme.palette.warning.light, 0.7)}, ${theme.palette.warning.light})`,
    },
  };
};

export const getCardContactlessStyle = () => (theme: Theme) => ({
  fontSize: '9cqw',
  color: alpha(theme.palette.common.white, 0.85),
});

export const getCardFaceStyle = () => ({
  position: 'absolute',
  insetInline: '5cqw',
  insetBlockStart: '17cqw',
  insetBlockEnd: '4.5cqw',
  justifyContent: 'space-between',
});

export const getCardNumberStyle = () => (theme: Theme) => ({
  fontFamily: 'ui-monospace, "SF Mono", Consolas, "Courier New", monospace',
  fontSize: '6.3cqw',
  fontWeight: 600,
  letterSpacing: '0.12em',
  lineHeight: 1,
  whiteSpace: 'nowrap',
  color: lighten(theme.palette.grey[300], 0.1),
  // Raised metallic print: a light edge below and a dark one above.
  textShadow: `0 1px 0 ${alpha(theme.palette.common.white, 0.35)}, 0 -1px 0 ${alpha(theme.palette.common.black, 0.55)}`,
});

export const getCardDetailStyle = () => (theme: Theme) => ({
  fontSize: '4.6cqw',
  fontWeight: 500,
  color: alpha(theme.palette.common.white, 0.8),
  whiteSpace: 'nowrap',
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
      containerType: 'inline-size',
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
