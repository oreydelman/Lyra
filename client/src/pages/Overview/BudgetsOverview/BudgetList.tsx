import { ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

interface BudgetListProps {
  children: ReactNode;
}

const BudgetList = ({ children }: BudgetListProps) => (
  <ScrollableColumn spacing={2} flex={1} minHeight={0}>
    {children}
  </ScrollableColumn>
);

export default BudgetList;
