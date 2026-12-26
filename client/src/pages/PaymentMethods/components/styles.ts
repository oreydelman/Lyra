import { alpha, Theme } from '@mui/material/styles';

import { getTwoLineClampStyle } from '@/components/shared/management/styles';
import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';

export const getRaisedBadgeSize = () => ({
  width: { xs: 34, md: 40 },
  height: { xs: 34, md: 40 },
  flexShrink: 0,
  borderRadius: '12px',
});

export const getRaisedBadgeStyle = () => (theme: Theme) => ({
  ...getRaisedBadgeSize(),
  color: theme.palette.grey[100],
  background: `linear-gradient(145deg, ${theme.palette.grey[600]}, ${theme.palette.grey[800]})`,
  boxShadow: `0 6px 12px ${alpha(theme.palette.common.black, 0.3)}, inset 0 1px 0 ${alpha(theme.palette.common.white, 0.25)}`,
});

export const getBoardStyle = () => ({
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' },
  alignItems: 'start',
  gap: { xs: 2.75, md: 2.5 },
});

export const getMethodListStyle = () => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gridAutoRows: '1fr',
  gap: 1.25,
});

export const getPaymentCardsStackStyle = () => ({ maxWidth: { xs: 420, md: 'none' } });

export const getMethodTileStyle = () => ({
  minHeight: 64,
  display: 'flex',
  paddingInlineStart: 1.25,
  py: 0.5,
});

export const METHOD_ROW = {
  spacing: 1,
  width: '100%',
  minWidth: 0,
  titleProps: {
    fontWeight: 600,
    noWrap: false,
    sx: { ...getTwoLineClampStyle(), fontSize: { xs: '0.875rem', md: '0.9375rem' } },
  },
} satisfies Partial<ListRowLayoutProps>;
