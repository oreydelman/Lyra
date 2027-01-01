import { alpha, SxProps, Theme } from '@mui/material';

import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';
import { SectionLayoutProps } from '@/components/shared/ui/SectionLayout';

export const MAX_WEEK_COUNT = 6;
export const WEEKDAY_ROW_HEIGHT = 18;
export const MIN_DAY_CELL_HEIGHT = 28;
const WEEK_GAP = 4;

export const getMinCalendarHeight = (weekCount: number) =>
  WEEKDAY_ROW_HEIGHT + weekCount * (MIN_DAY_CELL_HEIGHT + WEEK_GAP);

export const getCalendarGridStyle = (weekCount: number) => ({
  flex: 1,
  display: 'grid',
  gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
  gridTemplateRows: `${WEEKDAY_ROW_HEIGHT}px repeat(${weekCount}, minmax(${MIN_DAY_CELL_HEIGHT}px, 1fr))`,
  rowGap: `${WEEK_GAP}px`,
  columnGap: 0.25,
  textAlign: 'center',
});

interface DayCellStyleParams {
  isToday: boolean;
  isPast: boolean;
  isOutsideMonth: boolean;
  isSelected: boolean;
  isClickable: boolean;
}

export const getDayCellStyle = ({
  isToday,
  isPast,
  isOutsideMonth,
  isSelected,
  isClickable,
}: DayCellStyleParams): SxProps<Theme> => ({
  height: '100%',
  borderRadius: 1.5,
  alignItems: 'center',
  justifyContent: 'center',
  cursor: isClickable ? 'pointer' : 'default',
  fontSize: '0.8rem',
  lineHeight: 1.2,
  fontWeight: isToday ? 600 : 400,
  color: isToday
    ? 'primary.main'
    : isOutsideMonth
      ? 'text.disabled'
      : isPast
        ? 'text.secondary'
        : 'text.primary',
  opacity: isOutsideMonth ? 0.4 : 1,
  bgcolor: (theme: Theme) => (isToday ? alpha(theme.palette.primary.main, 0.12) : 'transparent'),
  outline: '1.5px solid',
  outlineColor: (theme: Theme) =>
    isSelected && !isToday ? alpha(theme.palette.primary.main, 0.6) : 'transparent',
  transition: 'background-color 0.15s',
  '&:hover': {
    bgcolor: (theme: Theme) =>
      isClickable ? alpha(theme.palette.primary.main, isToday ? 0.18 : 0.06) : undefined,
  },
});

export const EVENT_DOT_SIZE = 5;

export const getEventDotsRowStyle = (): SxProps<Theme> => ({ height: EVENT_DOT_SIZE, mt: 0.25 });

export const getEventDotStyle = (color: 'success' | 'error'): SxProps<Theme> => ({
  width: EVENT_DOT_SIZE,
  height: EVENT_DOT_SIZE,
  borderRadius: '50%',
  bgcolor: `${color}.main`,
});

export const EVENT_ROW = {
  spacing: 2,
  sx: { py: 0.5 },
  titleProps: { fontWeight: 400 },
  valueProps: { variant: 'body2', fontWeight: 500 },
} satisfies Partial<ListRowLayoutProps>;

export const DAY_BALANCE_ROW = {
  spacing: 2,
  sx: { py: 0.25 },
  titleProps: { variant: 'caption', color: 'text.secondary', fontWeight: 400, noWrap: false },
  valueProps: { variant: 'body2', fontWeight: 600 },
} satisfies Partial<ListRowLayoutProps>;

export const DAY_SECTION = {
  spacing: 0,
  sx: { minWidth: 200 },
  titleProps: { variant: 'caption', color: 'text.secondary', fontWeight: 400 },
} satisfies Partial<SectionLayoutProps>;

export const SIDE_LIST_SECTION = {
  spacing: 0,
  sx: { flex: 1, minWidth: 0 },
  titleProps: { variant: 'caption', color: 'text.secondary', fontWeight: 400, sx: { mb: 0.5 } },
} satisfies Partial<SectionLayoutProps>;
