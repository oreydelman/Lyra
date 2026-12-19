import { alpha, Theme } from '@mui/material/styles';

export const getRaisedBadgeStyle = () => (theme: Theme) => ({
  width: { xs: 34, md: 40 },
  height: { xs: 34, md: 40 },
  flexShrink: 0,
  borderRadius: '12px',
  color: theme.palette.grey[100],
  background: `linear-gradient(145deg, ${theme.palette.grey[600]}, ${theme.palette.grey[800]})`,
  boxShadow: `0 6px 12px ${alpha(theme.palette.common.black, 0.3)}, inset 0 1px 0 ${alpha(theme.palette.common.white, 0.25)}`,
});

export const getBoardStyle = () => ({
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.7fr) repeat(2, minmax(0, 1fr))' },
  alignItems: 'start',
  gap: { xs: 2.75, md: 2.5 },
});

export const getMethodListStyle = () => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gridAutoRows: '1fr',
  gap: 1.25,
});
