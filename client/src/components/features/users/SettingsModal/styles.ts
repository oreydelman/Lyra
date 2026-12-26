import { SxProps, Theme } from '@mui/material';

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
