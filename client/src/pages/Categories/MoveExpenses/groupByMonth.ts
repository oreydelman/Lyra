import { MovableExpense } from '@lyra/shared';
import dayjs from 'dayjs';

export interface ExpenseMonth {
  // YYYY-MM
  period: string;
  expenses: MovableExpense[];
}

export const groupByMonth = (expenses: MovableExpense[]): ExpenseMonth[] => {
  const byPeriod = new Map<string, MovableExpense[]>();

  for (const expense of expenses) {
    const period = dayjs(expense.date).format('YYYY-MM');

    byPeriod.set(period, [...(byPeriod.get(period) ?? []), expense]);
  }

  return [...byPeriod].map(([period, monthExpenses]) => ({ period, expenses: monthExpenses }));
};
