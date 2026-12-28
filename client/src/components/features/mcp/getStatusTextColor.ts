import { darken, Theme } from '@mui/material/styles';

// The main amber and green are made for icons and borders. As small text on a light background they
// are too pale to read.
export const getStatusTextColor = ({ palette }: Theme, status: 'warning' | 'success') =>
  palette.mode === 'light' ? darken(palette[status].dark, 0.3) : palette[status].main;
