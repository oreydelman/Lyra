import { alpha, keyframes, Theme } from '@mui/material';
import { media, sizes } from '@oreydelman/myui';

import { ToastTone } from '@/components/shared/feedback/RingToast/types';

export const TOAST_RING = { size: 42, strokeWidth: 8 };
export const TOAST_MAX_WIDTH = 420;

const TOUCH_TARGET = 44;
// The raised "+" stands above the bar, so the toast has to clear it too.
const ABOVE_BOTTOM_NAV = `calc(${sizes.bottomNavHeight + 24}px + env(safe-area-inset-bottom))`;
const BELOW_STATUS_BAR = 'calc(8px + env(safe-area-inset-top))';

export type ToastPlace = 'message' | 'action' | 'top';

const PLACES: Record<ToastPlace, object> = {
  message: {
    top: { xs: BELOW_STATUS_BAR, sm: 'auto' },
    bottom: { xs: 'auto', sm: ABOVE_BOTTOM_NAV, md: 24 },
    justifyItems: { xs: 'center', sm: 'end' },
  },
  // Within reach of the thumb, because it waits for a tap.
  action: { bottom: { xs: ABOVE_BOTTOM_NAV, md: 24 }, justifyItems: 'center' },
  top: { top: BELOW_STATUS_BAR, justifyItems: 'center' },
};

export const getToastLayerStyle = (place: ToastPlace) => ({
  position: 'fixed',
  zIndex: 'snackbar',
  left: 0,
  right: 0,
  display: 'grid',
  px: { xs: 1.5, sm: 3 },
  pointerEvents: 'none',
  ...PLACES[place],
});

export const getToastCardStyle = ({ palette }: Theme) => {
  const isDark = palette.mode === 'dark';

  return {
    maxWidth: '100%',
    color: palette.text.primary,
    // Opaque and one step above the page, so it reads over any content.
    bgcolor: isDark ? '#1f2732' : palette.background.paper,
    border: `1px solid ${isDark ? alpha('#94a3b8', 0.16) : alpha('#0f172a', 0.08)}`,
    borderRadius: '16px',
    boxShadow: isDark ? '0 12px 32px rgba(0, 0, 0, 0.45)' : '0 12px 32px rgba(15, 23, 42, 0.14)',
  };
};

export const getToastRowStyle = (hasAction: boolean) => ({
  minHeight: 58,
  py: 0.875,
  paddingInlineStart: 1.25,
  paddingInlineEnd: hasAction ? 0.75 : 2.5,
});

export const getToastTitleStyle = () => ({
  fontSize: '1rem',
  fontWeight: 700,
  lineHeight: 1.3,
  overflowWrap: 'anywhere',
  textWrap: 'pretty',
});

export const getToastDetailStyle = () => ({
  fontSize: '0.8125rem',
  lineHeight: 1.35,
  overflowWrap: 'anywhere',
  textWrap: 'pretty',
});

export const getToastButtonStyle = () => ({
  minHeight: TOUCH_TARGET,
  px: 1.5,
  fontSize: '0.9375rem',
  fontWeight: 700,
  flexShrink: 0,
});

export const getCountStyle = () => ({
  display: 'grid',
  placeItems: 'center',
  flexShrink: 0,
  width: TOAST_RING.size,
  height: TOAST_RING.size,
  borderRadius: '50%',
  bgcolor: 'action.selected',
  fontSize: '1.0625rem',
  fontWeight: 700,
});

export const getToneColor =
  (tone: ToastTone) =>
  ({ palette }: Theme) => {
    const amber = palette.mode === 'light' ? palette.warning.dark : palette.warning.main;
    const colors: Record<ToastTone, string> = {
      success: palette.text.secondary,
      info: palette.text.secondary,
      warning: amber,
      limit: amber,
      error: palette.error.main,
    };

    return colors[tone];
  };

const draw = keyframes`
  from { stroke-dasharray: 0 100; }
`;

const drain = keyframes`
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: -100; }
`;

export const getArcStyle = (color: string, length: number) => ({
  fill: 'none',
  stroke: color,
  strokeDasharray: `${length} 100`,
  strokeLinecap: length === 100 ? 'butt' : 'round',
  animation: `${draw} 480ms cubic-bezier(0.2, 0.8, 0.2, 1) 260ms both`,
  [media.reducedMotion]: { animation: 'none' },
});

// Keeps running under reduced motion: it is the time left, and its end event is the timer.
export const getCountdownArcStyle = (duration: number) => ({
  color: 'primary.main',
  fill: 'none',
  stroke: 'currentColor',
  strokeDasharray: '100 100',
  animation: `${drain} ${duration}ms linear forwards`,
});
