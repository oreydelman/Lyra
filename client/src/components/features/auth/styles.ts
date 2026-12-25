import { SxProps, Theme } from '@mui/material';

export const getCodeBoxStyle = (isActive: boolean, hasError: boolean): SxProps<Theme> => ({
  width: { xs: 44, sm: 52 },
  height: { xs: 52, sm: 56 },
  '& input': {
    textAlign: 'center',
    fontSize: '1.35rem',
    fontWeight: 600,
    p: 0,
    height: '100%',
  },
  '& .MuiOutlinedInput-root': {
    height: '100%',
    borderRadius: 2,
    bgcolor: 'action.hover',
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: hasError ? 'error.main' : isActive ? 'primary.main' : 'divider',
    borderWidth: isActive ? 2 : 1,
  },
});
