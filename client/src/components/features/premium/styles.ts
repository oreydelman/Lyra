import { alpha, darken, Theme } from '@mui/material/styles';

// Nunito has no Hebrew glyphs, so this gives Nunito to Latin text and Heebo to Hebrew.
export const GIFT_FONT = '"Nunito", "Heebo", system-ui, sans-serif';
export const THUMB_SIZE = 48;
export const THUMB_INSET = 4;
const TRACK_HEIGHT = 58;
const SPRING = '.35s cubic-bezier(.2,1,.3,1)';

const getShimmerTextStyle = (base: string, shine: string, seconds: number, isStill: boolean) => ({
  background: `linear-gradient(100deg, ${base} 35%, ${shine} 50%, ${base} 65%)`,
  backgroundSize: '250% 100%',
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  color: 'transparent',
  animation: isStill ? 'none' : `giftShimmer ${seconds}s linear infinite`,
  '@keyframes giftShimmer': {
    from: { backgroundPosition: '100% 0' },
    to: { backgroundPosition: '-100% 0' },
  },
});

export const getScreenStyle = (theme: Theme, isUnlocked: boolean) => {
  const glow = alpha(theme.palette.primary.main, isUnlocked ? 0.3 : 0.12);

  return {
    display: 'flex',
    p: 2.5,
    border: 0,
    borderRadius: 0,
    // The theme's paper blur would pin the confetti canvas to the scrolling content.
    backdropFilter: 'none',
    overflowX: 'hidden',
    color: theme.palette.text.primary,
    fontFamily: GIFT_FONT,
    backgroundColor: theme.palette.background.default,
    backgroundImage: `radial-gradient(ellipse 70% 55% at 50% 28%, ${glow}, transparent 72%)`,
    '& .MuiTypography-root, & .MuiButton-root': { fontFamily: GIFT_FONT },
  };
};

export const getColumnStyle = (isStill: boolean) => ({
  width: '100%',
  maxWidth: 380,
  m: 'auto',
  textAlign: 'center',
  alignItems: 'center',
  animation: isStill ? 'none' : 'giftRise .8s cubic-bezier(.2,1,.3,1) both',
  '@keyframes giftRise': { from: { opacity: 0, transform: 'translateY(24px)' } },
});

export const getEyebrowStyle = (theme: Theme) => {
  const line = `linear-gradient(90deg, transparent, ${theme.palette.primary.main})`;

  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1.25,
    mb: 2.75,
    fontSize: 13,
    fontWeight: 600,
    color: theme.palette.primary.light,
    '&::before, &::after': { content: '""', width: 28, height: '1px', background: line },
    '&::after': { transform: 'scaleX(-1)' },
  };
};

const CARD_RADIUS = '20px';

// The drag surface. It never tilts, so the browser cannot lose the finger or start scrolling.
export const getCardAreaStyle = (isStill: boolean) => ({
  width: '100%',
  mb: 3.75,
  perspective: '700px',
  cursor: isStill ? 'default' : 'grab',
  touchAction: isStill ? 'auto' : 'none',
  userSelect: 'none',
  WebkitUserSelect: 'none',
  WebkitTouchCallout: 'none',
  WebkitTapHighlightColor: 'transparent',
  '&:active': { cursor: isStill ? 'default' : 'grabbing' },
});

export const getCardStyle = (isStill: boolean) => ({
  position: 'relative',
  width: '100%',
  aspectRatio: '1.586',
  transformStyle: 'preserve-3d',
  willChange: 'transform',
  transition: isStill ? 'none' : 'transform .45s cubic-bezier(.2,1,.3,1)',
  animation: isStill ? 'none' : 'giftFloat 5s ease-in-out infinite',
  '@keyframes giftFloat': { '50%': { translate: '0 -6px' } },
});

const getCardLightingStyle = (isUnlocked: boolean, isStill: boolean) => ({
  filter: isUnlocked ? 'none' : 'grayscale(.85) brightness(.55)',
  transition: isStill ? 'none' : 'filter 1s',
});

export const getCardEdgeStyle = (theme: Theme, isUnlocked: boolean, isStill: boolean) => ({
  position: 'absolute',
  inset: 0,
  borderRadius: CARD_RADIUS,
  backgroundColor: darken(theme.palette.primary.dark, 0.45),
  boxShadow: `0 20px 50px ${alpha(theme.palette.common.black, 0.45)}, 0 0 60px ${alpha(theme.palette.primary.main, 0.18)}`,
  transform: 'translateZ(-10px)',
  ...getCardLightingStyle(isUnlocked, isStill),
});

export const getCardFaceStyle = (theme: Theme, isUnlocked: boolean, isStill: boolean) => {
  const { primary } = theme.palette;
  const corner = darken(primary.dark, 0.78);

  return {
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
    borderRadius: CARD_RADIUS,
    border: `1px solid ${alpha(primary.light, 0.25)}`,
    background: `linear-gradient(135deg, ${corner} 0%, ${darken(primary.dark, 0.62)} 45%, ${corner} 100%)`,
    ...getCardLightingStyle(isUnlocked, isStill),
  };
};

// Lifted above the face, so tilting the card moves the content against its background.
export const getCardContentStyle = (isUnlocked: boolean, isStill: boolean) => ({
  position: 'relative',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  p: '22px 24px',
  transform: 'translateZ(30px)',
  ...getCardLightingStyle(isUnlocked, isStill),
});

export const getSheenStyle = (theme: Theme, isUnlocked: boolean, isStill: boolean) => ({
  position: 'absolute',
  inset: '-40%',
  pointerEvents: 'none',
  background: `linear-gradient(115deg, transparent 40%, ${alpha(theme.palette.common.white, 0.22)} 50%, transparent 60%)`,
  transform: 'translateX(-60%)',
  animation: isUnlocked && !isStill ? 'giftSweep 3.4s ease-in-out infinite' : 'none',
  '@keyframes giftSweep': {
    '0%': { transform: 'translateX(-70%)' },
    '60%, 100%': { transform: 'translateX(70%)' },
  },
});

export const getWordmarkStyle = (theme: Theme) => ({
  position: 'relative',
  fontSize: 20,
  fontWeight: 800,
  letterSpacing: '.14em',
  color: theme.palette.common.white,
});

export const getVipChipStyle = (theme: Theme) => ({
  position: 'relative',
  px: 1.25,
  py: 0.5,
  borderRadius: '8px',
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '.14em',
  color: theme.palette.primary.light,
  border: `1px solid ${alpha(theme.palette.primary.light, 0.4)}`,
  backgroundColor: alpha(theme.palette.primary.main, 0.12),
});

export const getPremiumWordStyle = (theme: Theme, isStill: boolean) => ({
  position: 'relative',
  width: '100%',
  textAlign: 'start',
  fontSize: 40,
  fontWeight: 800,
  lineHeight: 1,
  ...getShimmerTextStyle(theme.palette.primary.light, theme.palette.common.white, 3.4, isStill),
});

export const getCardValueStyle = (theme: Theme) => ({
  position: 'relative',
  textAlign: 'start',
  fontSize: 13,
  color: alpha(theme.palette.common.white, 0.7),
  '& strong': {
    display: 'block',
    fontSize: 15,
    fontWeight: 600,
    color: theme.palette.common.white,
  },
});

export const getLockStyle = (isUnlocked: boolean) => ({
  position: 'absolute',
  inset: 0,
  display: 'grid',
  placeItems: 'center',
  transform: 'translateZ(48px)',
  opacity: isUnlocked ? 0 : 1,
  pointerEvents: 'none',
  transition: 'opacity .5s',
});

export const getLockLabelStyle = (theme: Theme) => ({
  px: 2,
  py: 1,
  borderRadius: '10px',
  fontSize: 14,
  fontWeight: 700,
  color: theme.palette.common.white,
  backgroundColor: alpha(theme.palette.background.default, 0.75),
  border: `1px solid ${theme.palette.divider}`,
});

export const getTrackStyle = (theme: Theme) => ({
  position: 'relative',
  width: '100%',
  height: TRACK_HEIGHT,
  flexShrink: 0,
  overflow: 'hidden',
  userSelect: 'none',
  touchAction: 'none',
  borderRadius: `${TRACK_HEIGHT / 2}px`,
  backgroundColor: alpha(theme.palette.primary.main, 0.1),
  border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
});

export const getFillStyle = (theme: Theme, isDragging: boolean) => ({
  position: 'absolute',
  top: 0,
  bottom: 0,
  left: 0,
  backgroundColor: alpha(theme.palette.primary.main, 0.35),
  transition: isDragging ? 'none' : `width ${SPRING}`,
});

export const getHintStyle = (theme: Theme, isStill: boolean) => ({
  position: 'absolute',
  inset: 0,
  display: 'grid',
  placeItems: 'center',
  pl: 8,
  pr: 2.5,
  fontSize: 15,
  fontWeight: 600,
  ...getShimmerTextStyle(theme.palette.secondary.main, theme.palette.common.white, 2.6, isStill),
});

export const getThumbStyle = (theme: Theme, isDragging: boolean, isStill: boolean) => ({
  position: 'absolute',
  top: THUMB_INSET,
  left: THUMB_INSET,
  width: THUMB_SIZE,
  height: THUMB_SIZE,
  display: 'grid',
  placeItems: 'center',
  borderRadius: '50%',
  outline: 'none',
  cursor: isDragging ? 'grabbing' : 'grab',
  color: theme.palette.background.default,
  backgroundColor: theme.palette.primary.main,
  boxShadow: `0 2px 12px ${alpha(theme.palette.primary.main, 0.5)}`,
  transition: isDragging ? 'none' : `transform ${SPRING}`,
  '&:focus-visible': { boxShadow: `0 0 0 3px ${theme.palette.common.white}` },
  '& svg': { animation: isStill ? 'none' : 'giftNudge 1.6s ease-in-out infinite' },
  '@keyframes giftNudge': { '50%': { transform: 'translateX(4px)' } },
});

export const getStartButtonStyle = () => ({
  height: TRACK_HEIGHT,
  flexShrink: 0,
  borderRadius: `${TRACK_HEIGHT / 2}px`,
  fontSize: 17,
  fontWeight: 700,
});
