import { Column } from '@oreydelman/myui/layout';
import { AddTile } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import FoldAway from '@/components/shared/ui/FoldAway';
import BudgetInsights from '@/pages/Budgets/components/BudgetInsights';
import BudgetRow from '@/pages/Budgets/components/BudgetsList/BudgetRow';
import { useBudgetsList } from '@/pages/Budgets/components/BudgetsList/BudgetsListContext';
import {
  getBudgetListStyle,
  getBudgetPageStyle,
} from '@/pages/Budgets/components/BudgetsList/styles';
import UmbrellaRow from '@/pages/Budgets/components/BudgetsList/UmbrellaRow';
import UnbudgetedSection from '@/pages/Budgets/components/BudgetsList/UnbudgetedSection';
import { revealElement } from '@/pages/Budgets/components/revealElement';
import {
  BudgetListItem,
  isUmbrellaItem,
  UmbrellaBudgetItem,
  UnbudgetedCategory,
} from '@/utils/entities/budget';
import { BudgetInsight } from '@/utils/entities/budgetInsights';

const ROW_OPENING_MS = 300;

interface BudgetsListProps {
  budgeted: BudgetListItem[];
  umbrellasWithoutBudget: UmbrellaBudgetItem[];
  unbudgeted: UnbudgetedCategory[];
  insights: BudgetInsight[];
  daysLeft: number;
  openCreateDialog: () => void;
}

const BudgetsList = ({
  budgeted,
  umbrellasWithoutBudget,
  unbudgeted,
  insights,
  daysLeft,
  openCreateDialog,
}: BudgetsListProps) => {
  const { t } = useTranslation('budgets');
  const { budgets, transactions, open } = useBudgetsList();

  const revealBudget = ({ categoryId, umbrellaId }: BudgetInsight) => {
    open([categoryId, ...(umbrellaId ? [umbrellaId] : [])]);
    setTimeout(
      () => revealElement(document.getElementById(`budget-${categoryId}`)),
      ROW_OPENING_MS
    );
  };

  const renderRow = (item: BudgetListItem) => {
    if (isUmbrellaItem(item)) {
      return <UmbrellaRow umbrella={item} />;
    }

    const budget = budgets.find(({ categoryId }) => categoryId === item.id);

    return (
      budget && (
        <BudgetRow
          name={item.name}
          icon={item.icon}
          color={item.color}
          spent={item.spent}
          budget={budget}
        />
      )
    );
  };

  return (
    <Column spacing={2} sx={getBudgetPageStyle()}>
      <BudgetInsights
        insights={insights}
        daysLeft={daysLeft}
        hasSpending={transactions.length > 0}
        reveal={revealBudget}
      />
      <Column component="section" sx={getBudgetListStyle()}>
        <FoldAway items={budgeted.map(item => ({ key: item.id, content: renderRow(item) }))} />
      </Column>
      {umbrellasWithoutBudget.length + unbudgeted.length > 0 && (
        <UnbudgetedSection umbrellas={umbrellasWithoutBudget} categories={unbudgeted} />
      )}
      <AddTile variant="bar" label={t('createBudget')} onClick={openCreateDialog} />
    </Column>
  );
};

export default BudgetsList;
