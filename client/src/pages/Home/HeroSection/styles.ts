import { alpha, type SxProps, type Theme } from '@mui/material';

const ACCENT = '#a78bfa';
const ACCENT_ON_LIGHT = '#7c3aed';
const CTA_TEXT = '#0a0f16';
const NAVBAR_ALLOWANCE_PX = 64;

export const getHeroSectionStyle: SxProps<Theme> = {
  position: 'relative',
  flexShrink: 0,
  overflow: 'hidden',
  minHeight: { md: `calc(100dvh - ${NAVBAR_ALLOWANCE_PX}px)` },
};

export const getHeroLayoutStyle: SxProps<Theme> = {
  flex: 1,
  width: '100%',
  maxWidth: { md: 1200, lg: 1320 },
  mx: 'auto',
  px: { xs: 3, md: 8 },
  pt: { xs: 5, md: 0 },
  gap: { xs: 4, md: 6 },
  flexDirection: { xs: 'column', md: 'row' },
  alignItems: { xs: 'center', md: 'stretch' },
  justifyContent: 'space-between',
};

export const getContentStyle: SxProps<Theme> = {
  position: 'relative',
  zIndex: 1,
  flex: { md: '1 1 0' },
  width: '100%',
  minWidth: 0,
  containerType: 'inline-size',
  maxWidth: { xs: 520, md: 600 },
  alignSelf: 'center',
  alignItems: { xs: 'center', md: 'flex-start' },
  textAlign: { xs: 'center', md: 'start' },
  gap: { xs: 2.5, md: 3.5 },
  pb: { md: 4 },
};

const SINGLE_LINE_FONT_SIZE = { xs: 'min(2.375rem, 11cqi)', md: 'min(4.25rem, 11cqi)' };
const WRAPPING_FONT_SIZE = { xs: '2.375rem', md: '4.25rem' };

// Hebrew keeps the headline on one line and shrinks with the text column (cqi) so it never runs
// into the phone; the longer English headline wraps onto two lines at a fixed size instead.
export const getHeadlineStyle = (isSingleLine: boolean): SxProps<Theme> => ({
  whiteSpace: isSingleLine ? 'nowrap' : 'normal',
  fontSize: isSingleLine ? SINGLE_LINE_FONT_SIZE : WRAPPING_FONT_SIZE,
  fontWeight: 800,
  lineHeight: 1.12,
  letterSpacing: '-0.02em',
  color: 'text.primary',
});

// The brand purple is too light for large text on a white page, so light mode uses a deeper shade.
export const getHeadlineAccentStyle = (theme: Theme, isSingleLine: boolean): SxProps<Theme> => ({
  display: isSingleLine ? 'inline' : 'block',
  color: theme.palette.mode === 'dark' ? ACCENT : ACCENT_ON_LIGHT,
});

export const getSublineStyle: SxProps<Theme> = {
  maxWidth: 520,
  fontSize: { xs: '1.05rem', md: '1.2rem' },
  lineHeight: 1.65,
  color: 'text.secondary',
};

export const getCtaRowStyle: SxProps<Theme> = {
  flexDirection: { xs: 'column', sm: 'row' },
  alignItems: 'center',
  gap: { xs: 2, sm: 3.5 },
};

export const getHeroCtaStyle = (theme: Theme): SxProps<Theme> => ({
  height: 50,
  px: 4,
  borderRadius: 100,
  fontSize: '1.05rem',
  fontWeight: 800,
  color: CTA_TEXT,
  backgroundColor: ACCENT,
  boxShadow: `0 14px 40px ${alpha(ACCENT, theme.palette.mode === 'dark' ? 0.35 : 0.45)}`,
  '&:hover': {
    backgroundColor: '#b9a3fc',
    boxShadow: `0 18px 48px ${alpha(ACCENT, 0.5)}`,
  },
});

export const getHowItWorksLinkStyle: SxProps<Theme> = {
  fontSize: '0.95rem',
  fontWeight: 500,
  color: 'text.secondary',
  textDecorationColor: 'currentColor',
  textUnderlineOffset: '5px',
  textDecorationThickness: '1px',
  '&:hover': { color: 'text.primary' },
};

export const getTrustLineStyle: SxProps<Theme> = {
  fontSize: { xs: '0.9rem', md: '0.95rem' },
  color: 'text.secondary',
};
