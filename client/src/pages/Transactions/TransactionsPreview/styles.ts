import { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';

// One transaction, on a card or in the table.
export const TRANSACTION_ROW = {
  titleProps: { fontWeight: 600 },
  valueProps: { sx: { whiteSpace: 'nowrap' } },
} satisfies Partial<ListRowLayoutProps>;

export const DAY_HEADER_ROW = {
  spacing: 2,
  titleProps: { variant: 'caption', color: 'text.secondary', fontWeight: 700 },
  valueProps: { variant: 'caption', color: 'text.secondary', fontWeight: 700 },
} satisfies Partial<ListRowLayoutProps>;
