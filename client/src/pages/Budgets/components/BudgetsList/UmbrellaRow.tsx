import { Column } from '@oreydelman/myui/layout';

import FoldAway from '@/components/shared/ui/FoldAway';
import { useSteadyOrder } from '@/hooks/common/useSteadyOrder';
import BudgetRowSummary from '@/pages/Budgets/components/BudgetsList/BudgetRowSummary';
import { useBudgetsList } from '@/pages/Budgets/components/BudgetsList/BudgetsListContext';
import UmbrellaSubRow from '@/pages/Budgets/components/BudgetsList/UmbrellaSubRow';
import UnbudgetedUmbrellaSummary from '@/pages/Budgets/components/BudgetsList/UnbudgetedUmbrellaSummary';
import { useUmbrellaNote } from '@/pages/Budgets/components/BudgetsList/useUmbrellaNote';
import { UmbrellaBudgetItem } from '@/utils/entities/budget';

interface UmbrellaRowProps {
  umbrella: UmbrellaBudgetItem;
}

const UmbrellaRow = ({ umbrella }: UmbrellaRowProps) => {
  const describeNote = useUmbrellaNote();
  const { openIds, toggle } = useBudgetsList();
  const subs = useSteadyOrder(umbrella.subs);
  const { id, name, icon, color, spent, limit } = umbrella;
  const isOpen = openIds.has(id);

  const summary = { name, icon, color, spent, isOpen, toggle: () => toggle(id) };

  return (
    <Column>
      {limit === null ? (
        <UnbudgetedUmbrellaSummary {...summary} />
      ) : (
        <BudgetRowSummary {...summary} limit={limit} note={describeNote(umbrella)} />
      )}
      <FoldAway
        items={
          isOpen ? subs.map(sub => ({ key: sub.id, content: <UmbrellaSubRow sub={sub} /> })) : []
        }
      />
    </Column>
  );
};

export default UmbrellaRow;
