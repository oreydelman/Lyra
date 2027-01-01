import { useState } from 'react';

import { useBudgetsOverview } from '@/hooks/business/useBudgetsOverview';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import BudgetRings from '@/pages/Budgets/components/BudgetRings';
import BudgetsList from '@/pages/Budgets/components/BudgetsList';
import { BudgetsListContext } from '@/pages/Budgets/components/BudgetsList/BudgetsListContext';
import { BudgetDto } from '@/types/Budget';

interface BudgetsViewProps {
  year: number;
  month: number;
  openCreateDialog: () => void;
  removeBudget: (budget: BudgetDto, name: string) => void;
}

const BudgetsView = ({ year, month, openCreateDialog, removeBudget }: BudgetsViewProps) => {
  const isSmallScreen = useIsSmallScreen();
  const { budgets, transactions, previousSpentMap, ...overview } = useBudgetsOverview(year, month);
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

  const open = (ids: string[]) => setOpenIds(current => new Set([...current, ...ids]));

  const close = (categoryId: string) =>
    setOpenIds(current => new Set([...current].filter(id => id !== categoryId)));

  const toggle = (categoryId: string) =>
    openIds.has(categoryId) ? close(categoryId) : open([categoryId]);

  const closeAndRemoveBudget = (budget: BudgetDto, name: string) => {
    close(budget.categoryId);
    removeBudget(budget, name);
  };

  return (
    <BudgetsListContext.Provider
      value={{
        year,
        month,
        budgets,
        transactions,
        previousSpentMap,
        openIds,
        open,
        toggle,
        removeBudget: closeAndRemoveBudget,
      }}
    >
      {isSmallScreen ? (
        <BudgetRings {...overview} />
      ) : (
        <BudgetsList {...overview} openCreateDialog={openCreateDialog} />
      )}
    </BudgetsListContext.Provider>
  );
};

export default BudgetsView;
