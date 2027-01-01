import { SxProps, Theme } from '@mui/material';

export const TITLE_LINE_HEIGHT = 24;
// A title with a line under it. Months without that line keep the same height, so nothing jumps.
export const HEADER_HEIGHT = 44;

export const getViewEntranceStyle = (): SxProps<Theme> => ({
  '@keyframes moneyViewAppears': {
    from: { opacity: 0, transform: 'translateY(6px)' },
  },
  animation: 'moneyViewAppears 240ms ease-out',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});
