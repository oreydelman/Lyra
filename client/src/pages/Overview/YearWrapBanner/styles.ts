import { alpha, type SxProps, type Theme } from '@mui/material/styles';

import { NUMBER_FONT, WRAP_COLORS } from '@/components/features/yearWrap/styles';

const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
const NIGHT = '#1b1240';

export const ENTRANCE_MS = 420;
/** The space the overview keeps between its cards. */
const CARD_GAP = '32px';

/** Opens and closes the gap below together with the banner, so the cards under it never jump. */
export const getEntranceStyle = (isLeaving: boolean): SxProps<Theme> => ({
  '@keyframes wrapBannerGapOpens': { from: { marginBottom: `-${CARD_GAP}` } },
  '@keyframes wrapBannerGapCloses': { to: { marginBottom: `-${CARD_GAP}` } },
  flexShrink: 0,
  animation: `${isLeaving ? 'wrapBannerGapCloses' : 'wrapBannerGapOpens'} ${ENTRANCE_MS}ms cubic-bezier(0.4, 0, 0.2, 1) forwards`,
  [REDUCED_MOTION]: { animationDuration: '1ms', transition: 'none !important' },
});

// The same night in light and dark mode, because it is the way into the wrap and the wrap is dark.
export const getBannerStyle = (): SxProps<Theme> => ({
  position: 'relative',
  overflow: 'hidden',
  alignItems: 'center',
  justifyContent: 'center',
  flexDirection: { xs: 'column', md: 'row' },
  textAlign: 'center',
  columnGap: 3,
  rowGap: 1.5,
  py: 2.5,
  px: 5.5,
  borderRadius: 4,
  border: `1px solid ${alpha(WRAP_COLORS.accent, 0.45)}`,
  backgroundColor: NIGHT,
  backgroundImage: `radial-gradient(ellipse 75% 110% at 50% 115%, ${alpha(WRAP_COLORS.accent, 0.5)}, transparent)`,
});

export const getFireworkStyle = (size: number, delay: number): SxProps<Theme> => ({
  '@keyframes wrapBannerBurst': {
    '0%': { strokeDashoffset: 1, opacity: 0 },
    '12%': { opacity: 1 },
    '55%': { strokeDashoffset: 0, opacity: 1 },
  },
  '@keyframes wrapBannerGlow': {
    '0%': { opacity: 0, transform: 'scale(0.2)' },
    '30%': { opacity: 1, transform: 'scale(1.1)' },
  },
  position: 'absolute',
  width: size,
  height: size,
  pointerEvents: 'none',
  mixBlendMode: 'screen',
  '& path': {
    fill: 'none',
    strokeWidth: 2.4,
    strokeLinecap: 'round',
    strokeDasharray: 1,
    opacity: 0.85,
    animation: `wrapBannerBurst 1.5s cubic-bezier(0.15, 0.8, 0.3, 1) ${delay}s backwards`,
    [REDUCED_MOTION]: { animation: 'none' },
  },
  '& circle': {
    opacity: 0.6,
    animation: `wrapBannerGlow 1.5s ease-out ${delay}s backwards`,
    [REDUCED_MOTION]: { animation: 'none' },
  },
});

export const getTitleStyle = (isHeadline: boolean): SxProps<Theme> => ({
  position: 'relative',
  fontFamily: NUMBER_FONT,
  fontSize: isHeadline ? '1.5rem' : '1.2rem',
  fontWeight: isHeadline ? 800 : 700,
  lineHeight: 1.25,
  color: WRAP_COLORS.title,
  textWrap: 'balance',
});

export const getYearStyle = (): SxProps<Theme> => ({ color: WRAP_COLORS.fact });

export const getActionStyle = (): SxProps<Theme> => ({
  minHeight: 40,
  px: 2.5,
  flexShrink: 0,
  borderRadius: '20px',
  fontSize: '1rem',
  fontWeight: 700,
  color: NIGHT,
  backgroundColor: WRAP_COLORS.fact,
  backdropFilter: 'none',
  '&:hover': { backgroundColor: '#ffd798' },
  '&:focus-visible': { outline: `3px solid ${WRAP_COLORS.title}`, outlineOffset: 2 },
});

export const getDismissStyle = (): SxProps<Theme> => ({
  position: 'absolute',
  top: 4,
  insetInlineEnd: 4,
  color: WRAP_COLORS.text,
  '&:hover': { color: WRAP_COLORS.title },
});
