import { SxProps, Theme } from '@mui/material';

export const getFlowPageStyle = (visibleHeight: number | null): SxProps<Theme> => ({
  display: 'flex',
  flexDirection: 'column',
  height: visibleHeight ? `${visibleHeight}px` : '100dvh',
  width: '100%',
  bgcolor: 'background.default',
  overflow: 'hidden',
});

export const getFlowScrollStyle: SxProps<Theme> = {
  flex: { xs: 1, md: '0 1 auto' },
  minHeight: 0,
  pl: { xs: 3, sm: 4 },
  pr: { xs: 3, sm: 4 },
  pt: 2,
  pb: 3,
};

export const getFlowFooterStyle: SxProps<Theme> = {
  flexShrink: 0,
  // The `borderTop` shorthand would reset the colour inside its breakpoint.
  borderTopStyle: 'solid',
  borderTopWidth: { xs: 1, md: 0 },
  borderTopColor: 'divider',
  bgcolor: 'background.default',
  pl: { xs: 3, sm: 4 },
  pr: { xs: 3, sm: 4 },
  pt: 1.5,
  pb: 'max(12px, env(safe-area-inset-bottom))',
};

export const getPrimaryActionStyle: SxProps<Theme> = {
  minHeight: 52,
  borderRadius: 3,
  fontWeight: 700,
  fontSize: '1rem',
};

export const visuallyHiddenStyle = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const;
