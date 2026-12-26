import { SxProps, Theme } from '@mui/material';

export const getSettingsScreenStyle = (): SxProps<Theme> => ({
  position: 'relative',
  height: '100dvh',
  overflow: 'hidden',
  backgroundColor: 'background.default',
});

export const getSettingsSubPageStyle = (): SxProps<Theme> => ({
  position: 'absolute',
  inset: 0,
  backgroundColor: 'background.default',
});

export const getSettingsHeaderStyle = (): SxProps<Theme> => ({
  flexShrink: 0,
  px: 1,
  pt: 'env(safe-area-inset-top)',
  minHeight: 'calc(60px + env(safe-area-inset-top))',
  borderBottom: 1,
  borderColor: 'divider',
});
