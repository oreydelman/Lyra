import { SxProps, Theme } from '@mui/material';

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
