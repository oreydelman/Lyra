import { SxProps, Theme } from '@mui/material';
import { alpha } from '@mui/material/styles';

import { getStatusTextColor } from '@/components/features/mcp/getStatusTextColor';
import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';
import { SectionLayoutProps } from '@/components/shared/ui/SectionLayout';

export const CATEGORY_CHANGES_SECTION = {
  titleProps: { variant: 'subtitle1', fontWeight: 700 },
} satisfies Partial<SectionLayoutProps>;

export const BATCH_HEADER_ROW = {
  textSpacing: 0.25,
  titleProps: { fontWeight: 600, noWrap: false, sx: { overflowWrap: 'anywhere' } },
  subtitleProps: { noWrap: false },
} satisfies Partial<ListRowLayoutProps>;

export const getBatchCardStyle = (): SxProps<Theme> => ({
  p: { xs: 1.5, sm: 2 },
  borderRadius: 2,
});

export const getBatchToggleStyle = (): SxProps<Theme> => ({
  display: 'block',
  width: '100%',
  textAlign: 'start',
  borderRadius: 1,
  '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
});

export const getExpandIconStyle = (isOpen: boolean): SxProps<Theme> => ({
  color: 'text.secondary',
  transform: isOpen ? 'rotate(180deg)' : 'none',
  transition: 'transform 250ms ease',
});

export const getChangeRowStyle = (): SxProps<Theme> => ({
  py: 1.25,
  borderTop: 1,
  borderColor: 'divider',
});

export const getUndoSummaryStyle = (theme: Theme) => ({
  mt: 1.5,
  mb: 1.25,
  px: 1.5,
  py: 1,
  borderRadius: 2,
  color: getStatusTextColor(theme, 'warning'),
  backgroundColor: alpha(theme.palette.warning.main, 0.1),
});
