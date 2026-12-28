import { Column } from '@oreydelman/myui/layout';

import BudgetCardSkeleton from '@/pages/Budgets/components/BudgetsList/BudgetCardSkeleton';

const CARD_COUNT = 5;

const BudgetsSkeleton = () => (
  <Column spacing={2}>
    {Array.from({ length: CARD_COUNT }, (_, index) => (
      <BudgetCardSkeleton key={index} />
    ))}
  </Column>
);

export default BudgetsSkeleton;
