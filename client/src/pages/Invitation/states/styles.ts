import { alpha, SxProps, Theme } from '@mui/material';

export const getGuestPageStyle: SxProps<Theme> = theme => ({
  height: '100dvh',
  width: '100%',
  alignItems: 'center',
  pl: 3,
  pr: 3,
  pb: 'max(16px, env(safe-area-inset-bottom))',
  bgcolor: 'background.default',
  backgroundImage: `radial-gradient(ellipse 100% 30% at 50% 0%, ${alpha(theme.palette.primary.main, 0.14)}, transparent 100%)`,
});

export const getGuestGroupStyle: SxProps<Theme> = { width: '100%', maxWidth: 380, m: 'auto', py: 3 };
