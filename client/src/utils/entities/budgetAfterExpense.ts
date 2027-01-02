import { listSubsOf } from '@lyra/shared';

import { BudgetDto } from '@/types/Budget';
import { CategoryDto } from '@/types/Category';
import { TransactionDto } from '@/types/Transaction';
import {
  BudgetListItem,
  buildBudgetList,
  calculateCategorySpent,
  isUmbrellaItem,
} from '@/utils/entities/budget';
import { BudgetUsage, describeBudgetUsage } from '@/utils/entities/budgetUsage';

export interface BudgetAfterExpense {
  name: string;
  icon: string;
  color: string;
  // Set when the expense counts in another month than the current one.
  monthName?: string;
  before: BudgetUsage;
  after: BudgetUsage;
}

interface ExpenseOnBudget {
  categoryId: string;
  amount: number;
  categories: CategoryDto[];
  budgets: BudgetDto[];
  // The month's expenses in these categories, with the new one among them.
  transactions: TransactionDto[];
  getName: (category: CategoryDto) => string;
  monthName?: string;
}

// An umbrella's budget is the sum of its subs, so their expenses count toward it too.
export const listCategoriesInBudget = (categories: CategoryDto[], categoryId: string) => [
  categoryId,
  ...listSubsOf(categories, categoryId).map(({ _id }) => _id),
];

const findBudgetItem = (items: BudgetListItem[], categoryId: string) =>
  items.find(({ id }) => id === categoryId) ??
  items
    .filter(isUmbrellaItem)
    .flatMap(({ subs }) => subs)
    .find(({ id }) => id === categoryId);

// Built from the budgets page's own list, so both always show the same number.
export const describeBudgetAfterExpense = ({
  categoryId,
  amount,
  categories,
  budgets,
  transactions,
  getName,
  monthName,
}: ExpenseOnBudget): BudgetAfterExpense | null => {
  const items = buildBudgetList({
    categories,
    budgets,
    spentMap: calculateCategorySpent(transactions),
    getName,
    generalName: '',
  });
  const item = findBudgetItem(items, categoryId);

  if (!item?.limit) {
    return null;
  }

  return {
    name: item.name,
    icon: item.icon,
    color: item.color,
    monthName,
    before: describeBudgetUsage(item.spent - amount, item.limit),
    after: describeBudgetUsage(item.spent, item.limit),
  };
};
