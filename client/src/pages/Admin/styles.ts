import { alpha, ChipProps, SxProps, Theme } from '@mui/material';

const ROW_PADDING_X = { xs: 4, md: 20 };
export const ACTIVITY_AVATAR_SIZE = 32;
const AVATAR_COLUMN_WIDTH = 44;
const TIMELINE_LINE_WIDTH = 2;
const SMALL_TEXT_BUTTON_PADDING_X = 5;
const DIVIDER_GAP_AFTER_AVATAR = 8;

const offsetFromRowStart = (offset: number) => ({
  xs: `${ROW_PADDING_X.xs + offset}px`,
  md: `${ROW_PADDING_X.md + offset}px`,
});

export const getActivityRowStyle = (): SxProps<Theme> => ({
  px: offsetFromRowStart(0),
  py: 1.25,
});

export const getActivityDividerStyle = (): SxProps<Theme> => ({
  ml: offsetFromRowStart(AVATAR_COLUMN_WIDTH + DIVIDER_GAP_AFTER_AVATAR),
});

export const getExpandIconStyle = (isExpanded: boolean): SxProps<Theme> => ({
  ml: 1,
  color: 'text.secondary',
  transform: isExpanded ? 'rotate(180deg)' : 'none',
  transition: 'transform 0.2s',
});

export const getActionCountPillStyle = (): SxProps<Theme> => ({
  px: 1.25,
  py: 0.25,
  borderRadius: 1.5,
  fontSize: 12,
  fontWeight: 600,
  whiteSpace: 'nowrap',
  color: 'primary.main',
  bgcolor: theme => alpha(theme.palette.primary.main, 0.14),
});

export const getEventDotStyle = (color: ChipProps['color']): SxProps<Theme> => ({
  position: 'relative',
  width: 8,
  height: 8,
  flexShrink: 0,
  borderRadius: '50%',
  bgcolor: color && color !== 'default' ? `${color}.main` : 'text.disabled',
});

// Physical `left` is mirrored by the RTL stylis plugin, which keeps the line under the avatar.
export const getTimelineStyle = (): SxProps<Theme> => ({
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: offsetFromRowStart((ACTIVITY_AVATAR_SIZE - TIMELINE_LINE_WIDTH) / 2),
    width: `${TIMELINE_LINE_WIDTH}px`,
    bgcolor: 'divider',
  },
});

export const getTimelineEntryStyle = (): SxProps<Theme> => ({
  px: offsetFromRowStart(0),
  py: 0.75,
});

export const getTimelineDotSlotStyle = (): SxProps<Theme> => ({
  width: `${ACTIVITY_AVATAR_SIZE}px`,
  mr: `${AVATAR_COLUMN_WIDTH - ACTIVITY_AVATAR_SIZE}px`,
  flexShrink: 0,
});

export const getShowMoreButtonStyle = (): SxProps<Theme> => ({
  alignSelf: 'flex-start',
  ml: offsetFromRowStart(AVATAR_COLUMN_WIDTH - SMALL_TEXT_BUTTON_PADDING_X),
});

export const getSectionCardStyle = (): SxProps<Theme> => ({
  bgcolor: 'background.paper',
  borderRadius: 2,
  border: 1,
  borderColor: 'divider',
  overflow: 'hidden',
});

export const getSectionTitleStyle = () => ({ fontWeight: 700, letterSpacing: 1.5 });

export const getStatGridStyle = (): SxProps<Theme> => ({
  display: 'grid',
  gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, minmax(0, 1fr))' },
  gap: { xs: 1.5, md: 2 },
});
