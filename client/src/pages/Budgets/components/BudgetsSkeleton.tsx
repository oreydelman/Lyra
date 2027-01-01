import { Column } from '@oreydelman/myui/layout';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import RingsSkeleton from '@/pages/Budgets/components/BudgetRings/RingsSkeleton';
import BudgetRowSkeleton from '@/pages/Budgets/components/BudgetsList/BudgetRowSkeleton';
import {
  getBudgetListStyle,
  getBudgetPageStyle,
} from '@/pages/Budgets/components/BudgetsList/styles';

const ROW_COUNT = 6;

const BudgetsSkeleton = () => {
  const isSmallScreen = useIsSmallScreen();

  if (isSmallScreen) {
    return <RingsSkeleton />;
  }

  return (
    <Column sx={{ ...getBudgetListStyle(), ...getBudgetPageStyle() }}>
      {Array.from({ length: ROW_COUNT }, (_, index) => (
        <BudgetRowSkeleton key={index} />
      ))}
    </Column>
  );
};

export default BudgetsSkeleton;
