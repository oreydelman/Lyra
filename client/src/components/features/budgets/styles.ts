import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';

export const BUDGET_BAR_STYLE = { flex: 1, height: 10, borderRadius: 3 };
export const BUDGET_PERCENT_SIZE = { height: 24, minWidth: 52 };

export const BUDGET_ROW = {
  spacing: 2,
  alignItems: 'flex-start',
  textSpacing: 0.5,
  titleProps: { variant: 'body1', fontWeight: 600, noWrap: false },
  subtitleProps: { variant: 'body2', dir: 'ltr', noWrap: false, sx: { alignSelf: 'flex-start' } },
} satisfies Partial<ListRowLayoutProps>;
