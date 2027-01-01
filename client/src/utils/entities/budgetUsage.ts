import { BudgetListItem, isUmbrellaItem, UmbrellaBudgetItem } from '@/utils/entities/budget';

export type BudgetStatus = 'over' | 'full' | 'low' | 'fine';

export interface BudgetUsage {
  status: BudgetStatus;
  left: number;
  // Parts of the bar. Past the limit the whole bar stands for what was spent.
  usedPercent: number;
  overPercent: number;
}

const LOW_FROM_PERCENT = 90;

const toCents = (amount: number) => Math.round(amount * 100);

const findStatus = (leftInCents: number, percent: number): BudgetStatus => {
  if (leftInCents < 0) {
    return 'over';
  }

  if (leftInCents === 0) {
    return 'full';
  }

  return percent >= LOW_FROM_PERCENT ? 'low' : 'fine';
};

export const describeBudgetUsage = (spent: number, limit: number): BudgetUsage => {
  const leftInCents = toCents(limit) - toCents(spent);
  const percent = Math.max(0, (spent / limit) * 100);
  const status = findStatus(leftInCents, percent);
  const usedPercent = status === 'over' ? (limit / spent) * 100 : Math.min(percent, 100);

  return {
    status,
    left: leftInCents / 100,
    usedPercent,
    overPercent: status === 'over' ? 100 - usedPercent : 0,
  };
};

interface BudgetGroups {
  budgeted: BudgetListItem[];
  umbrellasWithoutBudget: UmbrellaBudgetItem[];
}

const hasNothingToWatch = ({ spent, limit }: BudgetListItem) =>
  limit !== null && describeBudgetUsage(spent, limit).status === 'full';

// A budget used exactly, like insurance, needs no attention, so it goes last.
export const groupBudgets = (items: BudgetListItem[]): BudgetGroups => {
  const budgeted = items.filter(({ limit }) => limit !== null);

  return {
    budgeted: [
      ...budgeted.filter(item => !hasNothingToWatch(item)),
      ...budgeted.filter(hasNothingToWatch),
    ],
    umbrellasWithoutBudget: items.filter(isUmbrellaItem).filter(({ limit }) => limit === null),
  };
};
