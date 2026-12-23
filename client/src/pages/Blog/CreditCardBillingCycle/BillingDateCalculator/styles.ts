import type { SxProps, Theme } from '@mui/material';
import { alpha } from '@mui/material';

export const getCalculatorLayoutStyle = (): SxProps<Theme> => ({
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
  alignItems: 'start',
  gap: 2,
});

export const getAdviceStyle = (): SxProps<Theme> => theme => ({
  px: 2,
  py: 1.5,
  borderRadius: 2,
  backgroundColor: alpha(theme.palette.primary.main, 0.08),
});

export const getOptionRowStyle = (isRecommended: boolean): SxProps<Theme> => theme => ({
  minHeight: 44,
  px: 1,
  mx: -1,
  borderTop: `1px solid ${theme.palette.divider}`,
  backgroundColor: isRecommended ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
  transition: 'background-color 0.25s ease-out',
});
