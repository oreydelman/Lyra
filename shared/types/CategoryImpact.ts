export interface CategoryBudgetMonth {
  year: number;
  // 1-12
  month: number;
  limit: number;
}

// What moving or deleting a category would touch, so the person is told before it happens.
export interface CategoryImpact {
  expenseCount: number;
  recurringCount: number;
  // From the current month on.
  budgets: CategoryBudgetMonth[];
}

export interface MovableExpense {
  _id: string;
  name: string;
  amount: number;
  date: string;
}

export interface MovableExpensePage {
  expenses: MovableExpense[];
  total: number;
  hasMore: boolean;
}
