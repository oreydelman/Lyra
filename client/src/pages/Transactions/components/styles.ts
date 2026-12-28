import { StatLayoutProps } from '@/components/shared/ui/StatLayout';

export const MOBILE_TOTAL_STAT = {
  flex: 1,
  minWidth: 0,
  sx: { px: 1.5 },
  labelProps: { variant: 'caption', noWrap: true, lineHeight: 1.2 },
  valueProps: { variant: 'subtitle1', lineHeight: 1.3 },
} satisfies Partial<StatLayoutProps>;

export const MOBILE_TOTAL_ARROW_SIZE = 18;
