import { alpha, Theme } from '@mui/material';

import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';
import { StatLayoutProps } from '@/components/shared/ui/StatLayout';

// The round button beside a balance label, such as the "?" of InfoTooltip.
export const LABEL_ACTION_SIZE = 20;
export const USAGE_BAR_HEIGHT = 8;

export const BALANCE_STAT = {
  isValueFirst: true,
  alignItems: 'center',
  minWidth: '120px',
  valueProps: { variant: 'h5' },
} satisfies Partial<StatLayoutProps>;

export const METRIC_ROW = {
  spacing: 1,
  titleProps: { variant: 'body1', fontWeight: 600 },
  subtitleProps: { variant: 'body2', noWrap: false },
} satisfies Partial<ListRowLayoutProps>;

export const getMetricIconStyle = () => ({
  borderRadius: '12px',
  minWidth: 40,
  minHeight: 40,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: (theme: Theme) => alpha(theme.palette.text.primary, 0.06),
});
