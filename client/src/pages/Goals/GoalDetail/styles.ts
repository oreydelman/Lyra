import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';

export const PROJECTION_CHART_HEIGHT = 280;

export const CONTRIBUTION_ROW = {
  sx: { py: 1 },
  titleProps: { fontWeight: 400 },
  valueProps: { variant: 'body2', fontWeight: 600 },
} satisfies Partial<ListRowLayoutProps>;
