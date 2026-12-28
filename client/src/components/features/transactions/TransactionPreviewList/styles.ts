import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';

export const PREVIEW_ROW = {
  spacing: 2,
  sx: {
    px: 1.5,
    py: 1,
    borderRadius: 1,
    backgroundColor: 'action.hover',
    '&:hover': { backgroundColor: 'action.selected' },
  },
  titleProps: { noWrap: false },
  valueProps: { variant: 'body2', fontWeight: 600 },
} satisfies Partial<ListRowLayoutProps>;
