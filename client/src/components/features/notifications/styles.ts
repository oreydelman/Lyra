import { alpha, SxProps, Theme } from '@mui/material';

import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';

export const ANNOUNCEMENT_ICON_SIZE = 52;

const WRAPPING_TEXT = { noWrap: false, sx: { overflowWrap: 'anywhere' } } as const;

export const NOTIFICATION_ROW = {
  width: '100%',
  alignItems: 'flex-start',
  titleProps: { fontWeight: 600, ...WRAPPING_TEXT },
  subtitleProps: { variant: 'body2', ...WRAPPING_TEXT },
} satisfies Partial<ListRowLayoutProps>;

export const getNotificationRowStyle = (): SxProps<Theme> => ({
  width: '100%',
  p: 1,
  borderRadius: 2,
  textAlign: 'start',
  '&:hover, &.Mui-focusVisible': { backgroundColor: 'action.hover' },
});

export const getAnnouncementIconStyle = (): SxProps<Theme> => ({
  width: ANNOUNCEMENT_ICON_SIZE,
  height: ANNOUNCEMENT_ICON_SIZE,
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
  color: 'primary.main',
  backgroundColor: theme => alpha(theme.palette.primary.main, 0.12),
});

export const getBellBadgesStyle = (): SxProps<Theme> => ({
  position: 'absolute',
  top: 2,
  insetInlineEnd: -4,
  pointerEvents: 'none',
});

// marginLeft on purpose: the RTL style plugin mirrors it, but silently drops margin-inline-start.
// The ring in the paper colour keeps two overlapping badges readable as separate shapes.
export const getBellBadgeStyle =
  (color: 'primary' | 'error', isBehind: boolean): SxProps<Theme> =>
  theme => ({
    minWidth: 18,
    height: 18,
    px: 0.5,
    borderRadius: 9,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.65rem',
    fontWeight: 700,
    lineHeight: 1,
    color: theme.palette[color].contrastText,
    backgroundColor: theme.palette[color].main,
    boxShadow: `0 0 0 2px ${theme.palette.background.default}`,
    position: 'relative',
    zIndex: isBehind ? 0 : 1,
    marginLeft: isBehind ? '-13px' : 0,
  });
