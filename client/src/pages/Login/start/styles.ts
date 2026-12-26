import { alpha, SxProps, Theme } from '@mui/material';

// The phone screen's only decoration is one soft glow behind the title.
export const getStartPageStyle = (theme: Theme): SxProps<Theme> => ({
  height: '100dvh',
  width: '100%',
  minHeight: 0,
  bgcolor: 'background.default',
  backgroundImage: {
    xs: `radial-gradient(ellipse 90% 34% at 50% 34%, ${alpha(theme.palette.primary.main, 0.2)}, transparent 100%)`,
    md: 'none',
  },
});

export const getStartHeaderStyle: SxProps<Theme> = {
  flexShrink: 0,
  px: { xs: 1.5, md: 3 },
  pt: { xs: 1, md: 2 },
};

export const getStartScrollStyle: SxProps<Theme> = { flex: 1, minHeight: 0, pl: 3, pr: 3 };

export const getStartGroupStyle: SxProps<Theme> = {
  width: '100%',
  maxWidth: { xs: 420, md: 340 },
  m: 'auto',
  py: 2,
};

export const getEmailButtonStyle = (isFilled: boolean): SxProps<Theme> => ({
  minHeight: 48,
  borderRadius: 3,
  fontWeight: 700,
  ...(!isFilled && { borderColor: theme => alpha(theme.palette.primary.main, 0.5) }),
});

export const getGoogleCardStyle: SxProps<Theme> = { p: 2, borderRadius: 3, textAlign: 'center' };
