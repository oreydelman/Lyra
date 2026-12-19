import { alpha, Theme } from '@mui/material/styles';

export const getEntityTileStyle = (isHighlighted: boolean) => (theme: Theme) => ({
  minWidth: 0,
  boxSizing: 'border-box',
  borderRadius: '16px',
  border: '1px solid',
  borderColor: isHighlighted ? alpha(theme.palette.primary.main, 0.42) : theme.palette.divider,
  backgroundColor: isHighlighted
    ? alpha(theme.palette.primary.main, 0.1)
    : theme.palette.background.paper,
  cursor: 'pointer',
  transition: 'border-color 0.2s',
  '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: 2 },
  '@media (hover: hover)': { '&:hover': { borderColor: theme.palette.primary.main } },
});

export const getTwoLineClampStyle = () => ({
  flex: 1,
  minWidth: 0,
  overflow: 'hidden',
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
  overflowWrap: 'anywhere',
  lineHeight: 1.3,
});
