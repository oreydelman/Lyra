import { alpha, type SxProps, type Theme } from '@mui/material';

import { DEMO_COLORS } from '@/pages/Home/HeroSection/HeroPhone/demoColors';
import {
  BALANCE_CARD_HEIGHT,
  COMPACT_STAGE_HEIGHT,
  LIST,
  PHONE,
  ROW_HEIGHT,
  ROW_STEP,
  SCREEN,
  STAGE,
  STAGE_HEIGHT,
  STRIP_HEIGHT,
} from '@/pages/Home/HeroSection/HeroPhone/phoneGeometry';

const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
const TALL_DESKTOP = '@media (min-width: 1200px) and (min-height: 860px)';
const SCALE = 'var(--phone-scale)';
const NUMBER_FONT = '"Nunito", "Heebo", system-ui, sans-serif';
const SPRING_EASE = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const TITANIUM =
  'linear-gradient(140deg, #3d424a 0%, #a4aab2 22%, #5b6068 48%, #c3c9d1 72%, #474c54 100%)';
const PRESERVE_3D = { transformStyle: 'preserve-3d' } as const;

const scaled = (px: number) => `calc(${px}px * ${SCALE})`;

const fadeOutBottom = (fadePx: number) => {
  const gradient = `linear-gradient(to bottom, #000 calc(100% - ${fadePx}px), transparent 100%)`;

  return { maskImage: gradient, WebkitMaskImage: gradient };
};

export const getVisualStyle: SxProps<Theme> = {
  position: 'relative',
  flexShrink: 0,
  alignSelf: { xs: 'stretch', md: 'flex-end' },
  zIndex: 0,
  '--phone-scale': { xs: 0.8, md: 1 },
  [TALL_DESKTOP]: { '--phone-scale': 1.1 },
};

export const getStageStyle: SxProps<Theme> = {
  position: 'relative',
  width: { xs: '100%', md: scaled(STAGE.width) },
  height: { xs: scaled(COMPACT_STAGE_HEIGHT), md: scaled(STAGE_HEIGHT) },
  ...fadeOutBottom(110),
};

export const getStageRowStyle: SxProps<Theme> = {
  position: 'absolute',
  inset: 0,
  justifyContent: { xs: 'center', md: 'flex-end' },
  pt: { xs: scaled(STAGE.compactTopSpace), md: scaled(STAGE.topSpace) },
  pr: { xs: 0, md: scaled(STAGE.phoneInlineEndOffset) },
};

export const getAnchorStyle = (isClickable: boolean): SxProps<Theme> => ({
  position: 'relative',
  flexShrink: 0,
  width: scaled(PHONE.width),
  height: scaled(PHONE.height),
  perspective: { xs: '700px', md: '1200px' },
  perspectiveOrigin: '50% 30%',
  cursor: isClickable ? 'pointer' : 'default',
  WebkitTapHighlightColor: 'transparent',
});

const GLOW_CENTER_SHARE = 0.35;

// Glows sit outside the masked stage: a mask clips to its box and would cut them with a hard edge.
const getGlowFrame = (size: number): SxProps<Theme> => {
  const centerY = PHONE.height * GLOW_CENTER_SHARE - size / 2;

  return {
    position: 'absolute',
    pointerEvents: 'none',
    width: scaled(size),
    height: scaled(size),
    top: { xs: scaled(STAGE.compactTopSpace + centerY), md: scaled(STAGE.topSpace + centerY) },
    left: { xs: '50%', md: 'auto' },
    ml: { xs: scaled(-size / 2), md: 0 },
    right: { xs: 'auto', md: scaled(STAGE.phoneInlineEndOffset + PHONE.width / 2 - size / 2) },
  };
};

const getRadialGlow = (color: string, strength: number) =>
  `radial-gradient(closest-side, ${alpha(color, strength)}, transparent)`;

export const getGlowStyle = (theme: Theme): SxProps<Theme> => ({
  ...getGlowFrame(640),
  background: getRadialGlow(DEMO_COLORS.accent, theme.palette.mode === 'dark' ? 0.3 : 0.2),
} as SxProps<Theme>);

export const getRedGlowStyle = (theme: Theme): SxProps<Theme> => ({
  ...getGlowFrame(560),
  opacity: 1,
  background: getRadialGlow(DEMO_COLORS.red, theme.palette.mode === 'dark' ? 0.3 : 0.2),
} as SxProps<Theme>);

export const getRigStyle: SxProps<Theme> = {
  position: 'absolute',
  top: 0,
  left: '50%',
  ml: `-${PHONE.width / 2}px`,
  width: PHONE.width,
  height: PHONE.height,
  transform: `scale(${SCALE})`,
  transformOrigin: 'top center',
  ...PRESERVE_3D,
};

export const getFillLayerStyle: SxProps<Theme> = {
  position: 'absolute',
  inset: 0,
  ...PRESERVE_3D,
};

export const getTiltStyle = (isRtl: boolean): SxProps<Theme> => ({
  position: 'absolute',
  inset: 0,
  ...PRESERVE_3D,
  transform: {
    xs: 'none',
    md: `rotateY(${isRtl ? -16 : 16}deg) rotateX(5deg)`,
  },
});

export const getExtrusionLayerStyle = (depth: number): SxProps<Theme> => ({
  position: 'absolute',
  inset: 0,
  borderRadius: `${PHONE.radius}px`,
  background: TITANIUM,
  filter: `brightness(${0.85 - depth * 0.03})`,
  transform: `translateZ(-${depth}px)`,
});

export const getBackPlateStyle: SxProps<Theme> = {
  position: 'absolute',
  inset: 0,
  borderRadius: `${PHONE.radius}px`,
  backgroundColor: '#15181d',
  transform: `translateZ(-${PHONE.depth}px)`,
  boxShadow: '0 50px 90px rgba(0, 0, 0, 0.55)',
};

export const getSideButtonStyle = (side: 'left' | 'right', top: number, height: number): SxProps<Theme> => ({
  position: 'absolute',
  top,
  [side]: -2.5,
  width: 3.5,
  height,
  borderRadius: '2px',
  background: TITANIUM,
  transform: `translateZ(-${PHONE.depth / 2}px)`,
});

export const getFrontFrameStyle: SxProps<Theme> = {
  position: 'absolute',
  inset: 0,
  borderRadius: `${PHONE.radius}px`,
  background: TITANIUM,
  boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.28), 0 30px 70px rgba(0, 0, 0, 0.45)',
};

export const getBezelStyle: SxProps<Theme> = {
  position: 'absolute',
  inset: PHONE.frame,
  borderRadius: `${PHONE.radius - PHONE.frame}px`,
  backgroundColor: '#020305',
};

export const getScreenStyle: SxProps<Theme> = {
  position: 'absolute',
  inset: PHONE.screenInset,
  borderRadius: `${PHONE.screenRadius}px`,
  overflow: 'hidden',
  backgroundColor: DEMO_COLORS.screen,
  transform: `translateZ(${PHONE.screenZ}px)`,
};

export const getScreenContentStyle: SxProps<Theme> = {
  position: 'relative',
  height: SCREEN.height,
  px: `${SCREEN.paddingX}px`,
  pt: `${SCREEN.paddingTop}px`,
  gap: '10px',
};

export const getStatusTimeStyle: SxProps<Theme> = {
  position: 'absolute',
  top: 15,
  left: 28,
  fontFamily: NUMBER_FONT,
  fontSize: 12.5,
  fontWeight: 800,
  color: DEMO_COLORS.text,
};

export const getIslandStyle: SxProps<Theme> = {
  position: 'absolute',
  top: 10,
  left: 0,
  right: 0,
  mx: 'auto',
  width: 92,
  height: 26,
  borderRadius: '13px',
  backgroundColor: '#000',
};

export const getSpecularStyle: SxProps<Theme> = {
  position: 'absolute',
  inset: '-50%',
  pointerEvents: 'none',
  background:
    'linear-gradient(115deg, transparent 38%, rgba(255, 255, 255, 0.07) 46%, rgba(255, 255, 255, 0.02) 52%, transparent 60%)',
  animation: 'heroSpecularDrift 9s ease-in-out infinite alternate',
  '@keyframes heroSpecularDrift': {
    from: { transform: 'translate3d(-8%, -4%, 0)' },
    to: { transform: 'translate3d(8%, 4%, 0)' },
  },
  [REDUCED_MOTION]: { animation: 'none' },
};

export const getScreenRedEdgeStyle: SxProps<Theme> = {
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  borderRadius: `${PHONE.screenRadius}px`,
  boxShadow: `inset 0 0 36px ${alpha(DEMO_COLORS.red, 0.4)}`,
  opacity: 1,
};

export const getBalanceCardStyle: SxProps<Theme> = {
  position: 'relative',
  flexShrink: 0,
  height: BALANCE_CARD_HEIGHT,
  px: '18px',
  py: '14px',
  gap: '4px',
  borderRadius: '22px',
  backgroundColor: DEMO_COLORS.card,
  border: `1px solid ${DEMO_COLORS.border}`,
};

const getBalanceGlowBase = (color: string): SxProps<Theme> => ({
  position: 'absolute',
  inset: -1,
  borderRadius: '22px',
  pointerEvents: 'none',
  boxShadow: `0 0 28px ${alpha(color, 0.45)}, inset 0 0 18px ${alpha(color, 0.18)}`,
  border: `1px solid ${alpha(color, 0.45)}`,
});

export const getBalanceGreenGlowStyle: SxProps<Theme> = {
  ...getBalanceGlowBase(DEMO_COLORS.green),
  opacity: 0,
};

export const getBalanceRedGlowStyle: SxProps<Theme> = {
  ...getBalanceGlowBase(DEMO_COLORS.red),
  opacity: 1,
  transition: 'opacity 300ms ease-out',
};

export const getBalanceLabelStyle: SxProps<Theme> = {
  fontSize: 13,
  fontWeight: 500,
  color: DEMO_COLORS.muted,
};

export const getBalanceShakeStyle: SxProps<Theme> = {
  display: 'flex',
};

export const getBalanceValueStyle: SxProps<Theme> = {
  fontFamily: NUMBER_FONT,
  fontSize: 44,
  fontWeight: 800,
  lineHeight: 1.15,
  color: DEMO_COLORS.red,
  textShadow: `0 0 24px ${alpha(DEMO_COLORS.red, 0.35)}`,
};

export const getStripStyle: SxProps<Theme> = {
  flexShrink: 0,
  height: STRIP_HEIGHT,
  px: '14px',
  borderRadius: '14px',
  backgroundColor: alpha(DEMO_COLORS.accent, 0.12),
  border: `1px solid ${alpha(DEMO_COLORS.accent, 0.4)}`,
};

export const getStripLabelStyle: SxProps<Theme> = {
  fontSize: 12.5,
  fontWeight: 700,
  color: DEMO_COLORS.accent,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  animation: 'heroStripLabelIn 400ms ease-out',
  '@keyframes heroStripLabelIn': {
    from: { opacity: 0 },
    to: { opacity: 1 },
  },
  [REDUCED_MOTION]: { animation: 'none' },
};

export const getStripAmountStyle: SxProps<Theme> = {
  flexShrink: 0,
  fontFamily: NUMBER_FONT,
  fontSize: 15,
  fontWeight: 800,
};

export const getListStyle: SxProps<Theme> = {
  position: 'relative',
  flex: 1,
  mt: '4px',
  overflow: 'hidden',
  ...fadeOutBottom(70),
};

export const getRowSlotStyle = (index: number): SxProps<Theme> => ({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  transform: `translate3d(0, ${index * ROW_STEP}px, 0)`,
  transition: `transform 420ms ${SPRING_EASE}`,
  [REDUCED_MOTION]: { transition: 'none' },
});

const getRowSurface = (isIncome: boolean) =>
  isIncome
    ? { backgroundColor: alpha(DEMO_COLORS.green, 0.07), borderColor: alpha(DEMO_COLORS.green, 0.32) }
    : { backgroundColor: DEMO_COLORS.card, borderColor: DEMO_COLORS.border };

const FLOATING_SURFACE = { backgroundColor: 'transparent', borderColor: 'transparent' };

// A flying row draws no surface of its own: the glass and solid layers under it do.
export const getRowStyle = (isIncome: boolean, isFloating: boolean): SxProps<Theme> => ({
  position: 'relative',
  height: ROW_HEIGHT,
  px: '10px',
  gap: '10px',
  alignItems: 'center',
  borderRadius: '14px',
  borderWidth: 1,
  borderStyle: 'solid',
  ...(isFloating ? FLOATING_SURFACE : getRowSurface(isIncome)),
});

export const getRowIconStyle = (isIncome: boolean): SxProps<Theme> => ({
  flexShrink: 0,
  width: 30,
  height: 30,
  borderRadius: '9px',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 14,
  fontWeight: 800,
  color: isIncome ? DEMO_COLORS.green : DEMO_COLORS.red,
  backgroundColor: alpha(isIncome ? DEMO_COLORS.green : DEMO_COLORS.red, 0.16),
});

export const getRowNameStyle: SxProps<Theme> = {
  fontSize: 13,
  fontWeight: 700,
  lineHeight: 1.2,
  color: DEMO_COLORS.text,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

export const getRowLabelStyle: SxProps<Theme> = {
  fontSize: 11,
  lineHeight: 1.2,
  color: DEMO_COLORS.muted,
  whiteSpace: 'nowrap',
};

export const getRowAmountStyle: SxProps<Theme> = {
  flexShrink: 0,
  marginInlineStart: 'auto',
  fontFamily: NUMBER_FONT,
  fontSize: 14,
  fontWeight: 800,
};

export const getFlightLayerStyle: SxProps<Theme> = {
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  ...PRESERVE_3D,
};

// No left/top: the RTL style plugin would mirror them. In the LTR layer the static position is
// the top-left corner, which is the origin the flight geometry uses.
export const getFlyingCardStyle: SxProps<Theme> = {
  position: 'absolute',
  width: LIST.width,
  transformOrigin: '0 0',
  visibility: 'hidden',
};

export const getFlyingGlassStyle: SxProps<Theme> = {
  position: 'absolute',
  inset: '-5px -4px',
  borderRadius: '20px',
  backgroundColor: 'rgba(30, 38, 52, 0.62)',
  backdropFilter: 'blur(16px)',
  border: '1px solid rgba(255, 255, 255, 0.14)',
  boxShadow: '0 24px 50px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(0, 0, 0, 0.2)',
};

export const getFlyingSolidStyle: SxProps<Theme> = {
  position: 'absolute',
  inset: 0,
  borderRadius: '14px',
  backgroundColor: DEMO_COLORS.card,
  border: `1px solid ${DEMO_COLORS.border}`,
  opacity: 0,
};

export const getCaptionRowStyle: SxProps<Theme> = {
  position: 'absolute',
  bottom: { xs: 8, md: 14 },
  left: 0,
  right: 0,
  zIndex: 1,
  justifyContent: { xs: 'center', md: 'flex-end' },
  pr: { xs: 0, md: scaled(STAGE.phoneInlineEndOffset) },
};

export const getCaptionStyle: SxProps<Theme> = {
  width: { xs: 'auto', md: scaled(PHONE.width) },
  justifyContent: 'center',
  alignItems: 'center',
  gap: 0.5,
};

export const getCaptionTextStyle: SxProps<Theme> = {
  fontSize: '0.75rem',
  color: 'text.disabled',
};

export const getReplayButtonStyle: SxProps<Theme> = {
  color: 'text.secondary',
  fontSize: '1.05rem',
};
