import { alpha, Theme } from '@mui/material/styles';

import { SectionLayoutProps } from '@/components/shared/ui/SectionLayout';

interface EntityTileStyleOptions {
  isHighlighted: boolean;
  isClickable: boolean;
}

export const getEntityTileStyle =
  ({ isHighlighted, isClickable }: EntityTileStyleOptions) =>
  (theme: Theme) => ({
    minWidth: 0,
    boxSizing: 'border-box',
    borderRadius: '16px',
    border: '1px solid',
    borderColor: isHighlighted ? alpha(theme.palette.primary.main, 0.42) : theme.palette.divider,
    backgroundColor: isHighlighted
      ? alpha(theme.palette.primary.main, 0.1)
      : theme.palette.background.paper,
    cursor: isClickable ? 'pointer' : 'default',
    transition: 'border-color 0.2s',
    '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: 2 },
    '@media (hover: hover)': isClickable
      ? { '&:hover': { borderColor: theme.palette.primary.main } }
      : undefined,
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

export const ENTITY_SECTION = {
  spacing: 1.25,
  titleProps: {
    component: 'h2',
    variant: 'body2',
    fontWeight: 600,
    color: 'text.secondary',
  },
} satisfies Partial<SectionLayoutProps>;
