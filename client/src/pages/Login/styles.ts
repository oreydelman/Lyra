import { alpha, SxProps, Theme } from '@mui/material';

export const getPrimaryButtonStyle = (): SxProps<Theme> => ({
  borderRadius: '100px',
  textTransform: 'none',
  fontWeight: 700,
  fontSize: '1rem',
  py: 1.25,
  color: '#fff',
  background: (theme) =>
    `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
  boxShadow: (theme) => `0 8px 24px ${alpha(theme.palette.primary.main, 0.35)}`,
  '&:hover': {
    background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.dark} 100%)`,
  },
});

export const getOpenInBrowserBoxStyle = (): SxProps<Theme> => ({
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1.5,
  textAlign: 'start',
  borderRadius: 3,
  px: 2,
  py: 1.75,
  background: 'rgba(99, 102, 241, 0.12)',
  border: '1px solid rgba(129, 140, 248, 0.35)',
});

export const getOpenBadgeStyle = (): SxProps<Theme> => ({
  flexShrink: 0,
  width: 44,
  height: 44,
  borderRadius: '50%',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'rgba(255, 255, 255, 0.18)',
});

export const getOpenHintStyle = (): SxProps<Theme> => ({
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.5,
  color: 'rgba(255, 255, 255, 0.55)',
});

export const getDividerStyle = (): SxProps<Theme> => ({
  color: 'rgba(255, 255, 255, 0.4)',
  fontSize: '0.8rem',
  '&::before, &::after': {
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
});

export const getCopyButtonStyle = (): SxProps<Theme> => ({
  borderRadius: '100px',
  textTransform: 'none',
  fontWeight: 600,
  px: 3,
  color: 'rgba(255, 255, 255, 0.85)',
  borderColor: 'rgba(255, 255, 255, 0.25)',
  '&:hover': {
    borderColor: 'rgba(255, 255, 255, 0.5)',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
});

export const getUrlTextStyle = (): SxProps<Theme> => ({
  color: 'rgba(255, 255, 255, 0.45)',
  userSelect: 'all',
  wordBreak: 'break-all',
});

// Phones keep the picture with a glass card over it. Wide screens use the theme's own colors,
// because the brand panel beside the form carries the look there.
export const getStartPageStyle = (phoneImage: string): SxProps<Theme> => ({
  position: 'relative',
  display: 'flex',
  justifyContent: 'center',
  alignItems: { xs: 'flex-start', md: 'center' },
  paddingTop: { xs: '25vh', md: 0 },
  minHeight: 0,
  height: '100%',
  bgcolor: 'background.default',
  backgroundImage: { xs: `url(${phoneImage})`, md: 'none' },
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat',
});

export const getStartCardStyle: SxProps<Theme> = {
  width: { xs: '88%', sm: '100%' },
  maxWidth: 420,
  textAlign: 'center',
  borderRadius: 6,
  boxShadow: { xs: '0px 20px 60px rgba(0,0,0,0.6)', md: 'none' },
  background: { xs: 'rgba(17, 25, 40, 0.75)', md: 'transparent' },
  backdropFilter: { xs: 'blur(16px) saturate(180%)', md: 'none' },
  border: { xs: '1px solid rgba(255, 255, 255, 0.125)', md: 'none' },
};

export const getStartTitleStyle: SxProps<Theme> = {
  color: 'text.primary',
  background: { xs: 'linear-gradient(135deg, #ffffff 0%, #e0e7ff 100%)', md: 'none' },
  backgroundClip: { xs: 'text', md: 'border-box' },
  WebkitBackgroundClip: { xs: 'text', md: 'border-box' },
  WebkitTextFillColor: { xs: 'transparent', md: 'currentColor' },
  letterSpacing: '-0.02em',
};

export const getStartSubtitleStyle: SxProps<Theme> = {
  color: { xs: 'rgba(255, 255, 255, 0.7)', md: 'text.secondary' },
  fontSize: { xs: '0.95rem', sm: '1.1rem' },
  fontWeight: 400,
};

export const getEmailButtonStyle: SxProps<Theme> = {
  minHeight: 48,
  borderRadius: 3,
  color: { xs: '#e0e7ff', md: 'text.primary' },
  borderColor: { xs: 'rgba(167, 139, 250, 0.6)', md: 'divider' },
  '&:hover': { borderColor: '#a78bfa', backgroundColor: 'rgba(167, 139, 250, 0.08)' },
};

export const getHomeButtonStyle: SxProps<Theme> = {
  position: 'absolute',
  top: 12,
  insetInlineStart: 12,
  color: { xs: 'rgba(255,255,255,0.8)', md: 'text.secondary' },
  backdropFilter: 'blur(8px)',
  borderRadius: '100px',
  px: 2,
  '&:hover': {
    backgroundColor: { xs: 'rgba(255,255,255,0.12)', md: 'action.hover' },
    color: { xs: '#fff', md: 'text.primary' },
  },
};
