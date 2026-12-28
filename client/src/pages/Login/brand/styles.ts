import { SxProps, Theme } from '@mui/material';

// The panel keeps one deep purple in both themes, so the mark reads the same everywhere.
export const getBrandPanelStyle: SxProps<Theme> = {
  display: { xs: 'none', md: 'flex' },
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 2,
  px: 6,
  textAlign: 'center',
  color: 'common.white',
  overflow: 'hidden',
  background: 'radial-gradient(120% 90% at 50% 35%, #241a52 0%, #14112b 55%, #0c0a1c 100%)',
};

export const getMarkStageStyle: SxProps<Theme> = {
  width: 280,
  perspective: 900,
  '@keyframes lyraFloat': {
    '0%, 100%': { transform: 'translateY(0)' },
    '50%': { transform: 'translateY(-12px)' },
  },
  '@keyframes lyraShadow': {
    '0%, 100%': { transform: 'scaleX(1)', opacity: 0.9 },
    '50%': { transform: 'scaleX(0.85)', opacity: 0.6 },
  },
};

export const getMarkFloatStyle: SxProps<Theme> = {
  height: 280,
  transformStyle: 'preserve-3d',
  animation: 'lyraFloat 7s ease-in-out infinite',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
};

export const getMarkShadowStyle: SxProps<Theme> = {
  height: 18,
  mx: 4,
  mt: 1,
  borderRadius: '50%',
  background: 'radial-gradient(closest-side, rgba(0, 0, 0, 0.65), transparent)',
  animation: 'lyraShadow 7s ease-in-out infinite',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
};
