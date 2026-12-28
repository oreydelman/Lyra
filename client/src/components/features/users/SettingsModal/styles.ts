import { SxProps, Theme } from '@mui/material';

import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';
import { SectionLayoutProps } from '@/components/shared/ui/SectionLayout';

export const getSettingsCardStyle = (): SxProps<Theme> => ({
  border: 1,
  borderColor: 'divider',
  borderRadius: 3,
  backgroundColor: 'background.paper',
  overflow: 'hidden',
});

export const getSettingsRowStyle = (isClickable = false): SxProps<Theme> => ({
  width: '100%',
  minHeight: 64,
  px: 2,
  py: 1.5,
  gap: 1.5,
  alignItems: 'center',
  textAlign: 'start',
  ...(isClickable && { '&:hover, &.Mui-focusVisible': { backgroundColor: 'action.hover' } }),
});

export const getPasswordFormStyle = (isFullPage: boolean): SxProps<Theme> => ({
  flex: isFullPage ? 1 : 'none',
  minHeight: 0,
  gap: isFullPage ? 0 : 2,
});

export const getPasswordActionStyle = (isFullPage: boolean): SxProps<Theme> =>
  isFullPage ? { px: 3, py: 2, borderTop: 1, borderColor: 'divider' } : { alignItems: 'flex-end' };

// Every side is named: ScrollableColumn sets its own `pr`, which would override a shorthand.
export const getPasswordBodyPadding = (isFullPage: boolean) => {
  const padding = isFullPage ? 3 : 0;

  return { pt: padding, pb: padding, pl: padding, pr: padding };
};

export const getSettingsSelectStyle = (): SxProps<Theme> => ({
  width: 140,
  flexShrink: 0,
  '& .MuiSelect-select': { py: 0.75, fontSize: '0.875rem' },
});

export const CONNECTED_APP_ROW = {
  textSpacing: 0.5,
  titleProps: { fontWeight: 600, noWrap: false, sx: { overflowWrap: 'anywhere' } },
  subtitleProps: { noWrap: false },
} satisfies Partial<ListRowLayoutProps>;

export const getConnectedAppCardStyle = (): SxProps<Theme> => ({
  p: { xs: 1.5, sm: 2 },
  borderRadius: 2,
});

export const getConnectedAppIconStyle = () => ({
  color: 'text.secondary',
  mt: 0.25,
  flexShrink: 0,
  alignSelf: 'flex-start',
});

export const getCategoryEditingRowStyle = (): SxProps<Theme> => ({
  mt: 1.5,
  pt: 1,
  borderTop: 1,
  borderColor: 'divider',
  cursor: 'pointer',
});

export const STORAGE_SECTION = {
  spacing: 0.75,
  py: 1.5,
  px: 2,
  titleProps: { variant: 'body1', fontWeight: undefined },
} satisfies Partial<SectionLayoutProps>;

export const MEMBERS_SECTION = {
  spacing: 1,
  titleProps: { variant: 'subtitle2', fontWeight: 600 },
} satisfies Partial<SectionLayoutProps>;

export const MEMBER_ROW = {
  spacing: 2,
  sx: { px: 1.5, py: 1, borderRadius: 1.5, bgcolor: 'action.hover' },
  titleProps: { fontWeight: undefined, noWrap: false, sx: { wordBreak: 'break-word' } },
  subtitleProps: { noWrap: false, sx: { wordBreak: 'break-all' } },
} satisfies Partial<ListRowLayoutProps>;

export const HOUSEHOLD_ICON_SIZE = 44;

export const getHouseholdNameButtonStyle = (): SxProps<Theme> => ({
  alignSelf: 'flex-start',
  maxWidth: '100%',
  borderRadius: 1.5,
  px: 1,
  py: 0.75,
  textAlign: 'inherit',
  transition: 'background-color 160ms ease',
  '&:hover': { backgroundColor: 'action.hover' },
  '&:focus-visible': {
    outline: theme => `2px solid ${theme.palette.primary.main}`,
    outlineOffset: 2,
  },
});
