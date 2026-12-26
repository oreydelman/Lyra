import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import SwipeToDeleteHint from '@/pages/Transactions/TransactionsPreview/SwipeToDeleteHint';

interface TransactionsCardsLayoutProps {
  totals?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

const TransactionsCardsLayout = ({ totals, footer, children }: TransactionsCardsLayoutProps) => (
  <Column spacing={1} flex={1} minHeight={0} overflow="hidden">
    {totals}
    <SwipeToDeleteHint />
    <ScrollableColumn flex={1} sx={{ pr: 0.5 }}>
      {children}
    </ScrollableColumn>
    {footer}
  </Column>
);

export default TransactionsCardsLayout;
