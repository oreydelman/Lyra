import type { SxProps, Theme } from '@mui/material';
import { alpha } from '@mui/material';

export const getHeroStyle = (): SxProps<Theme> => ({
  flexDirection: { xs: 'column', md: 'row' },
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: { xs: 5, md: 8 },
});

export const getHeroTextStyle = (): SxProps<Theme> => ({
  flex: 1,
  width: '100%',
  minWidth: 0,
  maxWidth: 600,
});

export const getResultStyle =
  (): SxProps<Theme> =>
  ({ palette }) => ({
    padding: 2,
    borderRadius: '12px',
    backgroundColor: alpha(palette.primary.main, 0.08),
    border: `1px solid ${alpha(palette.primary.main, 0.2)}`,
  });
