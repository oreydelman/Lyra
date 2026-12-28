export interface CategoryMonthFigures {
  spent: number;
  budget: number | null;
}

export interface UmbrellaTotals {
  // Everything spent in the umbrella, with or without a budget.
  spent: number;
  // Null when neither the umbrella nor any of its subs has a budget.
  budget: number | null;
  // What the budget is measured against: general spending and the subs that have a budget.
  spentInBudget: number;
  // Spending of the subs without a budget, which is shown apart.
  spentOutsideBudget: number;
  left: number | null;
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

// Only months from before a category became an umbrella can hold a budget of its own.
export const totalUmbrella = (
  general: CategoryMonthFigures,
  subs: CategoryMonthFigures[]
): UmbrellaTotals => {
  const spent = general.spent + sum(subs.map(sub => sub.spent));
  const budgets = [general, ...subs]
    .map(entry => entry.budget)
    .filter((budget): budget is number => budget !== null);

  if (budgets.length === 0) {
    return { spent, budget: null, spentInBudget: 0, spentOutsideBudget: spent, left: null };
  }

  const budget = sum(budgets);
  const spentOutsideBudget = sum(subs.filter(sub => sub.budget === null).map(sub => sub.spent));
  const spentInBudget = spent - spentOutsideBudget;

  return { spent, budget, spentInBudget, spentOutsideBudget, left: budget - spentInBudget };
};
