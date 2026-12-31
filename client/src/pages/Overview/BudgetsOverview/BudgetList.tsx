import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode, Ref } from 'react';

import { useClosedHeight } from '@/pages/Overview/BudgetsOverview/useClosedHeight';

interface BudgetListProps {
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

// Beside other cards, a budget that opens scrolls in here instead of stretching the whole row of
// cards. Phones have one card per row, so there the card simply grows.
const BudgetList = ({ ref, children }: BudgetListProps) => {
  const { contentRef, closedHeight } = useClosedHeight();

  return (
    <ScrollableColumn ref={ref} flex="1 1 auto" minHeight={0} sx={{ height: { md: closedHeight } }}>
      <Column ref={contentRef} spacing={2}>
        {children}
      </Column>
    </ScrollableColumn>
  );
};

export default BudgetList;
