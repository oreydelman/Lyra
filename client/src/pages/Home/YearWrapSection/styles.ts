import type { SxProps, Theme } from '@mui/material';

export const getSectionLayoutStyle = (): SxProps<Theme> => ({
  width: '100%',
  maxWidth: 960,
  flexDirection: { xs: 'column', md: 'row' },
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: { xs: 6, md: 10 },
});

export const getSectionTitleStyle = (): SxProps<Theme> => ({
  fontSize: { xs: '1.8rem', md: '2.6rem' },
  fontWeight: 700,
  lineHeight: 1.2,
});
