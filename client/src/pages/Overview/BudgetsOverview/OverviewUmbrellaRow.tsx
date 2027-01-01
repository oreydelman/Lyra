import SubBudgetRow from '@/components/features/budgets/SubBudgetRow';
import UmbrellaBudgetRow from '@/components/features/budgets/UmbrellaBudgetRow';
import { useBudgetLeftText } from '@/components/features/budgets/useBudgetLeftText';
import { UmbrellaBudgetItem } from '@/utils/entities/budget';

interface OverviewUmbrellaRowProps {
  umbrella: UmbrellaBudgetItem;
  onOpened: (row: HTMLElement) => void;
}

const OverviewUmbrellaRow = ({ umbrella, onOpened }: OverviewUmbrellaRowProps) => {
  const describeLeft = useBudgetLeftText();
  const shownSubs = umbrella.subs.filter(({ spent, limit }) => spent !== 0 || limit !== null);

  return (
    <UmbrellaBudgetRow
      umbrella={umbrella}
      note={umbrella.left !== null && describeLeft(umbrella.left)}
      onOpened={onOpened}
    >
      {shownSubs.map(sub => (
        <SubBudgetRow key={sub.id} sub={sub} />
      ))}
    </UmbrellaBudgetRow>
  );
};

export default OverviewUmbrellaRow;
