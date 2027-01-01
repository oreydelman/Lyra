import { alpha, type SxProps, type Theme } from '@mui/material/styles';

import { NUMBER_FONT, WRAP_COLORS } from '@/components/features/yearWrap/styles';

const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
const NIGHT = '#1b1240';

const SHEET_WIDTH = 460;
/** Ends where the cards begin, so the sheet covers nothing on the page. */
const SHEET_HEIGHT = 68;
const DROP = 'transform 460ms cubic-bezier(0.2, 0.9, 0.25, 1), visibility 0s';
const RISE = 'transform 280ms cubic-bezier(0.3, 0, 0.3, 1), visibility 0s 280ms';

/** Takes no height, so the bar around it never moves. */
export const getPlaceStyle = (): SxProps<Theme> => ({
  height: 0,
  position: { xs: 'fixed', md: 'relative' },
  top: 0,
  insetInline: { xs: 8, md: 'auto' },
  zIndex: theme => ({ xs: theme.zIndex.appBar + 1, md: 1 }),
  flex: { md: 1 },
  alignSelf: { md: 'flex-start' },
  mx: { md: 2 },
});

// The same night in light and dark mode, because it is the way into the wrap and the wrap is dark.
export const getSheetStyle = (isOpen: boolean): SxProps<Theme> => ({
  position: 'absolute',
  top: 0,
  left: { xs: 0, md: `calc(50% - ${SHEET_WIDTH / 2}px)` },
  width: { xs: '100%', md: SHEET_WIDTH },
  height: SHEET_HEIGHT,
  overflow: 'hidden',
  alignItems: 'center',
  justifyContent: 'center',
  gap: { xs: 1.25, md: 2.5 },
  paddingInlineStart: { xs: 2, md: 5 },
  paddingInlineEnd: 5,
  borderRadius: '0 0 20px 20px',
  border: `1px solid ${alpha(WRAP_COLORS.accent, 0.45)}`,
  borderTop: 0,
  backgroundColor: NIGHT,
  backgroundImage: `radial-gradient(ellipse 75% 110% at 50% 115%, ${alpha(WRAP_COLORS.accent, 0.5)}, transparent)`,
  boxShadow: isOpen ? '0 10px 28px rgba(8, 4, 30, 0.45)' : 'none',
  transform: isOpen ? 'none' : 'translateY(-110%)',
  visibility: isOpen ? 'visible' : 'hidden',
  transition: isOpen ? DROP : RISE,
  [REDUCED_MOTION]: { transition: 'none' },
});

export const getFireworkStyle = (size: number, delay: number): SxProps<Theme> => ({
  '@keyframes wrapSheetBurst': {
    '0%': { strokeDashoffset: 1, opacity: 0 },
    '12%': { opacity: 1 },
    '55%': { strokeDashoffset: 0, opacity: 1 },
  },
  '@keyframes wrapSheetGlow': {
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
    animation: `wrapSheetBurst 1.5s cubic-bezier(0.15, 0.8, 0.3, 1) ${delay}s backwards`,
    [REDUCED_MOTION]: { animation: 'none' },
  },
  '& circle': {
    opacity: 0.6,
    animation: `wrapSheetGlow 1.5s ease-out ${delay}s backwards`,
    [REDUCED_MOTION]: { animation: 'none' },
  },
});

export const getTitleStyle = (isHeadline: boolean): SxProps<Theme> => ({
  position: 'relative',
  fontFamily: NUMBER_FONT,
  fontSize: isHeadline ? { xs: '1rem', md: '1.1875rem' } : { xs: '0.875rem', md: '1rem' },
  fontWeight: isHeadline ? 800 : 700,
  lineHeight: 1.25,
  color: WRAP_COLORS.title,
  textWrap: 'balance',
});

export const getYearStyle = (): SxProps<Theme> => ({ color: WRAP_COLORS.fact });

export const getActionStyle = (): SxProps<Theme> => ({
  minHeight: 40,
  px: { xs: 1.5, md: 2 },
  flexShrink: 0,
  borderRadius: '20px',
  fontSize: '0.9375rem',
  fontWeight: 700,
  whiteSpace: 'nowrap',
  color: NIGHT,
  backgroundColor: WRAP_COLORS.fact,
  backdropFilter: 'none',
  '&:hover': { backgroundColor: '#ffd798' },
  '&:focus-visible': { outline: `3px solid ${WRAP_COLORS.title}`, outlineOffset: 2 },
});

export const getDismissStyle = (): SxProps<Theme> => ({
  position: 'absolute',
  top: 14,
  insetInlineEnd: 2,
  width: 40,
  height: 40,
  color: WRAP_COLORS.text,
  '&:hover': { color: WRAP_COLORS.title },
});
