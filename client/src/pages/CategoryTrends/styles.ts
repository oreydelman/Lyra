import { SxProps, Theme } from '@mui/material';

import { StatLayoutProps } from '@/components/shared/ui/StatLayout';

export const getPanelContentStyle = (): SxProps<Theme> => ({
  flex: 1,
  minWidth: 0,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
  p: { xs: 2, sm: 2.5 },
  '&:last-child': { pb: { xs: 2, sm: 2.5 } },
});

export const PILL_NAME_MAX_WIDTH = 120;

export const LOADING_ROW_COUNT = 5;

const MIN_CHART_HEIGHT = 260;

export const getChartFrameStyle = (): SxProps<Theme> => ({
  flex: 1,
  minHeight: MIN_CHART_HEIGHT,
  height: { xs: MIN_CHART_HEIGHT, md: 'auto' },
  '& *:focus:not(:focus-visible)': { outline: 'none' },
});

export const MONTH_STAT = {
  spacing: 0.5,
  valueProps: { variant: 'h4' },
} satisfies Partial<StatLayoutProps>;
