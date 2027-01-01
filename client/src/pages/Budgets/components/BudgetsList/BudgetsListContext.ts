import { createContext, useContext } from 'react';

import { BudgetDto } from '@/types/Budget';
import { TransactionDto } from '@/types/Transaction';

interface BudgetsListContextValue {
  year: number;
  month: number;
  budgets: BudgetDto[];
  transactions: TransactionDto[];
  previousSpentMap: Map<string, number>;
  openIds: Set<string>;
  open: (categoryIds: string[]) => void;
  toggle: (categoryId: string) => void;
  removeBudget: (budget: BudgetDto, name: string) => void;
}

export const BudgetsListContext = createContext<BudgetsListContextValue | null>(null);

export const useBudgetsList = () => {
  const value = useContext(BudgetsListContext);

  if (!value) {
    throw new Error('useBudgetsList must be used inside BudgetsView');
  }

  return value;
};
