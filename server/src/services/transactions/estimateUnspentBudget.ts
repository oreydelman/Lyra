import { getParentId, listSubsOf, totalUmbrella } from '@lyra/shared';

import { IBudget } from '../../models/Budget';
import { ICategory } from '../../models/Category';
import { UnspentBudget } from '../../types/CashTimeline';
import { ITransactionPopulated } from '../../types/Transaction';
import { getEffectiveMonth } from '../../utils/transaction';
import { toBudgetMonth } from '../balance/ledger';

export interface BudgetSources {
  transactions: ITransactionPopulated[];
  budgets: IBudget[];
  categories: ICategory[];
}

export const NOTHING_UNSPENT: UnspentBudget = { amount: 0, categories: [] };

// Counts like the budgets page: everything bought or already scheduled in the month uses up its
// budget, and an umbrella is one budget for all of its subs.
export const estimateUnspentBudget = (
  budgetMonth: string,
  { transactions, budgets, categories }: BudgetSources
): UnspentBudget => {
  const limitByCategory = new Map(
    findBudgetsFor(budgetMonth, budgets).map(budget => [String(budget.categoryId), budget.limit])
  );
  const spentByCategory = sumSpending(budgetMonth, transactions);
  const figuresOf = ({ _id }: ICategory) => ({
    spent: spentByCategory.get(String(_id)) ?? 0,
    budget: limitByCategory.get(String(_id)) ?? null,
  });

  const unspent = categories
    .filter(category => category.type === 'Expense' && !getParentId(category))
    .map(category => {
      const subs = listSubsOf(categories, category._id);
      const { left } = totalUmbrella(figuresOf(category), subs.map(figuresOf));

      return {
        categoryId: String(category._id),
        name: category.name,
        key: category.key,
        amount: left ?? 0,
      };
    })
    .filter(({ amount }) => amount > 0)
    .sort((a, b) => b.amount - a.amount);

  return { amount: unspent.reduce((sum, { amount }) => sum + amount, 0), categories: unspent };
};

// Budgets are usually set one month at a time, so a month without any is expected to look like the
// last one that has them.
const findBudgetsFor = (budgetMonth: string, budgets: IBudget[]) => {
  const latestMonth = budgets
    .map(toBudgetMonth)
    .filter(month => month <= budgetMonth)
    .sort()
    .pop();

  return budgets.filter(budget => toBudgetMonth(budget) === latestMonth);
};

const sumSpending = (budgetMonth: string, transactions: ITransactionPopulated[]) => {
  const spentByCategory = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.category?.type !== 'Expense' || toBudgetMonth(getEffectiveMonth(tx)) !== budgetMonth) {
      continue;
    }

    const categoryId = String(tx.category._id);
    spentByCategory.set(categoryId, (spentByCategory.get(categoryId) ?? 0) + tx.amount);
  }

  return spentByCategory;
};
