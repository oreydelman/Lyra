import { alpha, darken, lighten, SxProps, Theme } from '@mui/material';

import { getMinCalendarHeight } from '@/pages/Overview/MoneyCalendar/styles';
import { BalanceStatus } from '@/utils/entities/cashTimeline';

// Enough room for the graph and the list side by side; a narrower card puts one above the other.
const HAS_ROOM_FOR_TWO_COLUMNS = '@container (min-width: 480px)';

// The list is a container of its own, so this asks how wide the list is, not the card.
const HAS_ROOM_BESIDE_THE_STRIP = '@container (min-width: 290px)';

// Date, name, balance. The balance strip gives up a little width in a narrow list.
const ROW_COLUMNS = '36px minmax(0, 1fr) minmax(clamp(82px, 30%, 94px), max-content)';

// Never taller than the calendar, so the card keeps its height when the view changes.
export const getTimelineFrameStyle = (weekCount: number): SxProps<Theme> => ({
  position: 'relative',
  flex: 1,
  minHeight: { md: getMinCalendarHeight(weekCount) },
  containerType: 'inline-size',
});

// Wide screens scroll inside the card. Phones scroll the page.
export const getTimelineContentStyle = (theme: Theme) => ({
  gap: theme.spacing(1),
  overflow: 'visible',
  [theme.breakpoints.up('md')]: {
    position: 'absolute',
    inset: 0,
    overflow: 'hidden auto',
    [HAS_ROOM_FOR_TWO_COLUMNS]: {
      flexDirection: 'row',
      gap: theme.spacing(3),
      overflow: 'hidden',
      paddingRight: 0,
    },
  },
});

// The list gets the larger share: a name and its amount need more width than the graph does.
export const getSummaryColumnStyle = (theme: Theme) => ({
  gap: theme.spacing(1),
  [theme.breakpoints.up('md')]: {
    [HAS_ROOM_FOR_TWO_COLUMNS]: { flex: '5 1 0', minWidth: 0 },
  },
});

export const getListColumnStyle = (theme: Theme) => ({
  overflow: 'visible',
  paddingRight: 0,
  [theme.breakpoints.up('md')]: {
    [HAS_ROOM_FOR_TWO_COLUMNS]: {
      flex: '6 1 0',
      minWidth: 0,
      overflow: 'hidden auto',
      paddingRight: theme.spacing(1),
    },
  },
});

export const getChartFrameStyle = (theme: Theme) => ({
  height: 148,
  touchAction: 'pan-y',
  '& *:focus:not(:focus-visible)': { outline: 'none' },
  [theme.breakpoints.up('md')]: {
    height: 104,
    [HAS_ROOM_FOR_TWO_COLUMNS]: { flex: '1 1 0', height: 'auto', minHeight: 0 },
  },
});

// One strip runs behind the rows, from today's balance down to the last one.
export const getTimelineRowsStyle = (theme: Theme) => ({
  position: 'relative',
  isolation: 'isolate',
  containerType: 'inline-size',
  display: 'grid',
  gridTemplateColumns: ROW_COLUMNS,
  columnGap: theme.spacing(1.25),
  borderRadius: '12px',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: 0,
    gridColumn: 3,
    zIndex: -1,
    backgroundColor: alpha(theme.palette.primary.main, 0.08),
  },
});

export const getTimelineRowStyle = (isHighlighted = false): SxProps<Theme> => ({
  gridColumn: '1 / -1',
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  alignItems: 'stretch',
  textAlign: 'start',
  borderRadius: '10px',
  transition: 'background-color 150ms',
  bgcolor: isHighlighted ? 'action.hover' : undefined,
  '&.MuiButtonBase-root:hover': { bgcolor: 'action.hover' },
  '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
});

export const CELL_PADDING = { xs: '9px', md: '4px' };

export const getBalanceCellStyle = (status: BalanceStatus, isNow: boolean): SxProps<Theme> => [
  {
    alignItems: 'center',
    justifyContent: 'center',
    px: 0.75,
    py: isNow ? { xs: 1.5, md: 0.5 } : 0.5,
    fontVariantNumeric: 'tabular-nums',
  },
  isNow && { bgcolor: 'primary.main', color: 'primary.contrastText' },
  !isNow && getStatusTint(status),
];

// Amber is below zero, red is past the overdraft limit. An ordinary balance has no color.
export const getStatusTint = (status: BalanceStatus) => (theme: Theme) => {
  if (status === 'positive') {
    return {};
  }

  const { main, dark } = theme.palette[status === 'belowZero' ? 'warning' : 'error'];

  return {
    ...layOverCard(theme, alpha(main, 0.2)),
    color: theme.palette.mode === 'dark' ? lighten(main, 0.2) : darken(dark, 0.3),
  };
};

// The card's own color goes under the tint, so the strip behind it doesn't show through.
const layOverCard = ({ palette }: Theme, tint: string) => ({
  backgroundColor: palette.background.paper,
  backgroundImage: `linear-gradient(${tint}, ${tint})`,
});

// Only income is colored, so the warnings in the strip stand out. The light theme's own green is
// too pale for text this small.
export const getAmountStyle = (amount: number) => ({ palette }: Theme) =>
  amount > 0 ? { color: palette.success[palette.mode === 'dark' ? 'main' : 'dark'] } : {};

// It leaves the strip visible beside it, and covers it only in a list too narrow for both.
export const getBreakdownFrameStyle = (): SxProps<Theme> => ({
  gridColumn: '1 / -1',
  [HAS_ROOM_BESIDE_THE_STRIP]: { gridColumn: '1 / 3' },
});

// Tighter on wide screens, where it has to fit the card together with the row it belongs to.
export const getBreakdownStyle = (theme: Theme) => ({
  gap: theme.spacing(0.5),
  marginTop: theme.spacing(0.25),
  marginBottom: theme.spacing(1.5),
  padding: theme.spacing(1.25, 1.5),
  borderRadius: '12px',
  ...layOverCard(theme, theme.palette.action.hover),
  [theme.breakpoints.up('md')]: {
    gap: 0,
    marginTop: 0,
    marginBottom: theme.spacing(0.25),
    padding: theme.spacing(0.5, 1.5),
  },
});

export const getBreakdownLinkStyle = (): SxProps<Theme> => ({
  alignSelf: 'flex-start',
  py: { xs: 0.75, md: 0.25 },
});

export const DETAIL_TEXT = { variant: 'body2', fontSize: '0.8125rem' } as const;
