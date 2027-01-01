import { alpha, SxProps, Theme } from '@mui/material';

import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';

// One transaction, on a card or in the table.
export const TRANSACTION_ROW = {
  titleProps: { fontWeight: 600 },
  valueProps: { sx: { whiteSpace: 'nowrap' } },
} satisfies Partial<ListRowLayoutProps>;

// A planned goal payment, which must not read as money that already moved.
export const GHOST_ROW = {
  ...TRANSACTION_ROW,
  titleProps: { fontWeight: 600, color: 'text.secondary' },
} satisfies Partial<ListRowLayoutProps>;

export const DAY_HEADER_ROW = {
  spacing: 2,
  titleProps: { variant: 'caption', color: 'text.secondary', fontWeight: 700 },
  valueProps: { variant: 'caption', color: 'text.secondary', fontWeight: 700 },
} satisfies Partial<ListRowLayoutProps>;

export const getIconFrameStyle =
  (isGhost: boolean): SxProps<Theme> =>
  theme => ({
    width: 40,
    height: 40,
    borderRadius: '10px',
    flexShrink: 0,
    bgcolor: isGhost ? 'transparent' : 'action.selected',
    border: isGhost ? `1.5px dashed ${alpha(theme.palette.text.secondary, 0.5)}` : 0,
  });
