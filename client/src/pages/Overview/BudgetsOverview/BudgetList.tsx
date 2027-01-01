import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode, Ref } from 'react';

import { useClosedHeight } from '@/pages/Overview/BudgetsOverview/useClosedHeight';

// Three budgets and the start of a fourth, so it is clear there is more to scroll to.
const MAX_LIST_HEIGHT = 320;

interface BudgetListProps {
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

// Beside other cards, a long list or a budget that opens scrolls in here instead of stretching the
// whole row of cards. The list still grows into any room the row has. Phones have one card per row,
// so there the card simply grows.
const BudgetList = ({ ref, children }: BudgetListProps) => {
  const { contentRef, closedHeight = MAX_LIST_HEIGHT } = useClosedHeight();
  const height = Math.min(closedHeight, MAX_LIST_HEIGHT);

  return (
    <ScrollableColumn ref={ref} flex="1 1 auto" minHeight={0} sx={{ height: { md: height } }}>
      <Column ref={contentRef} spacing={2}>
        {children}
      </Column>
    </ScrollableColumn>
  );
};

export default BudgetList;
