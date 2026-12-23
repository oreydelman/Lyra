import type { SxProps, Theme } from '@mui/material';
import { alpha } from '@mui/material';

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

export const getDayFieldStyle = (): SxProps<Theme> => ({
  '& .MuiInputBase-root, & .MuiInputBase-input': { cursor: 'pointer' },
});

export const getDayGridStyle = (): SxProps<Theme> => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(7, auto)',
  p: 1,
});

export const getDayCellStyle = (isSelected: boolean): SxProps<Theme> => theme => ({
  width: { xs: 44, sm: 40 },
  height: { xs: 44, sm: 40 },
  borderRadius: '50%',
  fontFamily: theme.typography.fontFamily,
  fontSize: '1rem',
  fontWeight: isSelected ? 700 : 400,
  color: isSelected ? theme.palette.primary.contrastText : theme.palette.text.primary,
  backgroundColor: isSelected ? theme.palette.primary.main : 'transparent',
  transition: 'background-color 0.15s ease-out',
  '&:hover': {
    backgroundColor: isSelected ? theme.palette.primary.dark : theme.palette.action.hover,
  },
  '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: 2 },
});
