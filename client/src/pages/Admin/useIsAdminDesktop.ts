import { useMediaQuery, useTheme } from '@mui/material';

export const useIsAdminDesktop = () => {
  const theme = useTheme();

  return useMediaQuery(theme.breakpoints.up('md'));
};
