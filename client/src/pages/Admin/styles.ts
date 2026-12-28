import { alpha, ChipProps, SxProps, Theme } from '@mui/material';
import { SystemStyleObject } from '@mui/system';

import { UserGroup, UserGroupKey } from './userGroups';

const ROW_PADDING_X = 8;
export const ACTIVITY_AVATAR_SIZE = 32;
const AVATAR_COLUMN_WIDTH = 44;
const TIMELINE_LINE_WIDTH = 2;
const SMALL_TEXT_BUTTON_PADDING_X = 5;
const DIVIDER_GAP_AFTER_AVATAR = 8;

const offsetFromRowStart = (offset: number) => `${ROW_PADDING_X + offset}px`;

// Rows reach past the card's text on both sides, so avatars line up with the title and a hovered
// row still has room around them.
export const getActivityListStyle = (): SxProps<Theme> => ({ mx: `-${ROW_PADDING_X}px` });

export const getActivityRowStyle = (): SxProps<Theme> => ({
  px: offsetFromRowStart(0),
  py: 1.25,
});

export const getActivityDividerStyle = (): SxProps<Theme> => ({
  ml: offsetFromRowStart(AVATAR_COLUMN_WIDTH + DIVIDER_GAP_AFTER_AVATAR),
  mr: offsetFromRowStart(0),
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

const MAX_BAR_HEIGHT = 84;
const COUNT_HEIGHT = 28;

export const getOverviewCardStyle = (): SxProps<Theme> => ({
  display: 'flex',
  flexDirection: { xs: 'column', lg: 'row' },
  alignItems: { lg: 'center' },
  gap: { xs: 2.75, lg: '5%' },
  p: { xs: 2.5, lg: 3.5 },
});

export const getUserTotalsStyle = (): SxProps<Theme> => ({
  flex: { lg: '0 0 32%' },
  maxWidth: { lg: 330 },
  gap: { xs: 1.75, lg: 2.5 },
});

export const getUserTotalsRowStyle = (): SxProps<Theme> => ({
  justifyContent: 'space-between',
  gap: 1,
  py: 1.25,
  borderBlock: '1px solid',
  borderColor: 'divider',
});

// The arrow itself, not the empty area around it, lines up with the edge of the chart.
export const getSignupsArrowStyle = (): SxProps<Theme> => ({ mx: -1, color: 'text.primary' });

export const getSignupDayStyle = (): SxProps<Theme> => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  flex: 1,
  minWidth: 0,
  containerType: 'inline-size',
  borderRadius: 2,
  '&:hover .signup-day-label:not([data-selected])': { bgcolor: 'action.hover' },
  '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
});

export const getSignupBarAreaStyle = (): SxProps<Theme> => ({
  height: MAX_BAR_HEIGHT + COUNT_HEIGHT,
  alignItems: 'center',
  justifyContent: 'flex-end',
  borderBottom: '1px solid',
  borderColor: theme => alpha(theme.palette.text.secondary, 0.3),
});

// `share` is the part of the chart's height that the bar fills, from 0 to 1.
export const getSignupBarShape = (share: number) => ({
  width: '52%',
  maxWidth: 32,
  height: share * MAX_BAR_HEIGHT,
  borderRadius: '4px 4px 0 0',
});

export const getSignupBarStyle = (share: number): SxProps<Theme> => ({
  ...getSignupBarShape(share),
  bgcolor: 'primary.main',
  transition: 'height 0.25s ease',
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
});

export const getSignupDayLabelStyle = (isSelected: boolean): SxProps<Theme> => ({
  alignItems: 'center',
  alignSelf: 'center',
  width: '100%',
  maxWidth: 56,
  mt: 1,
  py: 0.5,
  borderRadius: 2,
  fontSize: 13,
  // Below this the names of neighboring days would touch.
  '@container (max-width: 40px)': { fontSize: 11 },
  transition: 'background-color 0.2s, color 0.2s',
  bgcolor: isSelected ? 'primary.main' : 'transparent',
  color: isSelected ? 'primary.contrastText' : 'text.primary',
});

export const getSignupDetailStyle = (): SxProps<Theme> => ({
  flexDirection: { xs: 'column', md: 'row' },
  flexWrap: { md: 'wrap' },
  columnGap: 1.25,
  mt: 1.5,
});

const USER_GROUP_COLOR: Record<UserGroupKey, string> = {
  active: 'primary.main',
  stopped: 'warning.main',
  noTransactions: 'text.secondary',
  notOnboarded: 'text.disabled',
};

// The theme's warning yellow is only readable as text on a dark background.
export const getWarningTextStyle = (theme: Theme) => ({
  color: theme.palette.mode === 'dark' ? theme.palette.warning.main : theme.palette.warning.dark,
});

export const getFailuresToggleStyle = (): SxProps<Theme> => ({
  width: '100%',
  minHeight: 52,
  px: 2,
  py: 1,
  gap: 1.25,
  textAlign: 'start',
  '&:hover, &.Mui-focusVisible': { bgcolor: 'action.hover' },
});

export const getFailuresSummaryStyle = (isCalm: boolean): SxProps<Theme> => [
  { flex: 1, minWidth: 0, fontSize: 15, fontWeight: isCalm ? 400 : 600 },
  !isCalm && getWarningTextStyle,
];

export const getUserGroupSegmentStyle = (
  { key, count }: UserGroup,
  isDimmed: boolean
): SxProps<Theme> => ({
  flex: count,
  height: 12,
  borderRadius: '4px',
  bgcolor: USER_GROUP_COLOR[key],
  opacity: isDimmed ? 0.3 : 1,
  transition: 'opacity 0.2s',
});

export const getUserGroupsGridStyle = (): SxProps<Theme> => ({
  display: 'grid',
  gridTemplateColumns: {
    xs: 'repeat(auto-fit, minmax(140px, 1fr))',
    md: 'repeat(4, minmax(0, 1fr))',
    lg: 'repeat(2, minmax(0, 1fr))',
    xl: 'repeat(4, minmax(0, 1fr))',
  },
  gap: 1,
});

export const getUserGroupButtonStyle = (isSelected: boolean): SxProps<Theme> => ({
  minHeight: 44,
  px: 1.25,
  gap: 1,
  borderRadius: 2,
  border: 1,
  textAlign: 'start',
  borderColor: isSelected ? 'primary.main' : 'divider',
  bgcolor: isSelected ? theme => alpha(theme.palette.primary.main, 0.14) : 'transparent',
  transition: 'background-color 0.2s, border-color 0.2s',
  '&:hover, &.Mui-focusVisible': {
    bgcolor: isSelected ? theme => alpha(theme.palette.primary.main, 0.2) : 'action.hover',
  },
});

export const getUserGroupSwatchStyle = (group: UserGroupKey): SxProps<Theme> => ({
  width: 10,
  height: 10,
  flexShrink: 0,
  borderRadius: '3px',
  bgcolor: USER_GROUP_COLOR[group],
});

export const getActivityAndUsersStyle = (): SxProps<Theme> => ({
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 5fr) minmax(0, 7fr)' },
  gridAutoRows: { lg: 'minmax(480px, auto)' },
  gap: 2,
});

export const USER_ROW_AVATAR_SIZE = 36;

// Each name keeps its own direction, so a long one is cut at its end. Physical `left` is mirrored
// by the RTL stylis plugin, so names stay on the side of the avatar either way.
export const NAME_TEXT = { dir: 'auto', sx: { textAlign: 'left' } } as const;

export const USER_ROW = {
  sx: { width: '100%', py: 1.25 },
  titleProps: { ...NAME_TEXT, fontSize: 15, fontWeight: 600 },
  subtitleProps: { fontSize: 13 },
};

export const USER_IDENTITY_ROW = {
  titleProps: { ...NAME_TEXT, fontSize: 14, fontWeight: 600 },
  subtitleProps: { ...NAME_TEXT, fontSize: 12.5 },
};

export const getUserRowButtonStyle = (): SxProps<Theme> => ({
  textAlign: 'start',
  '&:hover, &.Mui-focusVisible': { bgcolor: 'action.hover' },
});

// The first column takes whatever the others leave, and cuts long names instead of widening.
export const getUsersTableStyle = (): SxProps<Theme> => ({
  '& th, & td': { px: 1, whiteSpace: 'nowrap' },
  '& th:first-of-type, & td:first-of-type': { width: '100%', maxWidth: 0, pl: 0 },
  '& th:last-of-type, & td:last-of-type': { pr: 0 },
});

export const getQuietButtonStyle = (isActive = false): SxProps<Theme> => ({
  borderColor: isActive ? 'primary.main' : 'divider',
});

// Beside the users card the activity card adds no height of its own: it fills the height the users
// card sets, and its list scrolls inside.
export const getActivityCardStyle = (): SxProps<Theme> => ({
  height: { lg: 0 },
  minHeight: { lg: '100%' },
});

// On a phone the line sits under the title, close to it, so the title is never cut.
export const getActivitySummaryStyle = (): SxProps<Theme> => ({
  mt: { xs: -1.5, sm: 0 },
  fontSize: 13,
  color: 'text.secondary',
});

const SCROLLBAR_WIDTH = 8;

// The scrollbar sits in the card's own padding, so the rows keep the same edges as the title. The
// list also runs to the card's bottom edge, so a row cut there reads as more to scroll.
export const getCardListStyle = (): SystemStyleObject<Theme> => ({
  flex: 1,
  gap: 2,
  pl: `${ROW_PADDING_X}px`,
  pr: { xs: `${ROW_PADDING_X}px` },
  ml: `-${ROW_PADDING_X}px`,
  mr: { xs: `-${ROW_PADDING_X}px`, lg: `-${ROW_PADDING_X + SCROLLBAR_WIDTH}px` },
  minHeight: { lg: 0 },
  overflowX: { xs: 'visible', lg: 'hidden' },
  overflowY: { xs: 'visible', lg: 'auto' },
  mb: { lg: -2.5 },
  pb: { lg: 2.5 },
  scrollbarGutter: { lg: 'stable' },
  '& > *': { flexShrink: 0 },
});

// Fits the first users and the button under them. It stays the same after a search or "Show more",
// so nothing else on the page moves.
const USERS_LIST_HEIGHT = 660;

export const getUsersListStyle = (): SxProps<Theme> => ({
  ...getCardListStyle(),
  flex: { lg: 'none' },
  height: { lg: USERS_LIST_HEIGHT },
});

export const getSearchFieldStyle = (): SxProps<Theme> => ({
  flex: { xs: '1 1 100%', md: '1 1 0' },
  '& .MuiOutlinedInput-root': { borderRadius: '12px' },
});
