import { fromCents, getParentId, listSubsOf, totalUmbrella } from '@lyra/shared';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { IBudget } from '../models/Budget';
import { ICategory } from '../models/Category';
import * as budgetRepository from '../repositories/budgetRepository';
import * as categoryRepository from '../repositories/categoryRepository';
import * as transactionRepository from '../repositories/transactionRepository';
import * as userRepository from '../repositories/userRepository';
import { ITransactionPopulated } from '../types/Transaction';
import { getTransactionSummary } from './transactions/transactionService';

dayjs.extend(utc);

const TOP_CATEGORY_COUNT = 5;

export interface CategorySummary {
  categoryId: string;
  name: string;
  icon: string;
  color: string;
  amount: number;
  budget: number | null;
  // Umbrellas only: spending of subs without a budget, which the budget doesn't cover.
  outsideBudget?: number;
}

export interface MonthlyReportSummary {
  monthlyIncome: number;
  monthlyExpenses: number;
  transactionCount: number;
  incomeCount: number;
  expenseCount: number;
  daysInMonth: number;
  savingsRate: number;
  topCategories: CategorySummary[];
}

interface MonthlyReportEligibilityResult {
  shouldShow: false;
}

interface MonthlyReportEligibleResult {
  shouldShow: true;
  month: string;
  summary: MonthlyReportSummary;
}

type EligibilityResult = MonthlyReportEligibilityResult | MonthlyReportEligibleResult;

const sumExpensesByCategory = (transactions: ITransactionPopulated[]): Map<string, number> => {
  const totals = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type !== 'Expense' || !tx.category) {
      continue;
    }

    const id = tx.category._id.toString();
    totals.set(id, (totals.get(id) ?? 0) + tx.amount);
  }

  return totals;
};

// Subs are reported inside their umbrella, so the top list compares whole areas of spending.
const summarizeTopCategories = (
  transactions: ITransactionPopulated[],
  categories: ICategory[],
  budgets: IBudget[]
): CategorySummary[] => {
  const spentById = sumExpensesByCategory(transactions);
  const budgetById = new Map(budgets.map(b => [b.categoryId.toString(), b.limit]));
  const toFigures = ({ _id }: ICategory) => ({
    spent: spentById.get(String(_id)) ?? 0,
    budget: budgetById.get(String(_id)) ?? null,
  });

  return categories
    .filter(category => !getParentId(category))
    .map(category => {
      const subs = listSubsOf(categories, category._id);
      const own = toFigures(category);
      const totals = subs.length > 0 ? totalUmbrella(own, subs.map(toFigures)) : null;
      const { spent, budget } = totals ?? own;

      return {
        categoryId: String(category._id),
        name: category.name,
        icon: category.icon,
        color: category.color,
        amount: fromCents(spent),
        budget: budget === null ? null : fromCents(budget),
        ...(totals && { outsideBudget: fromCents(totals.spentOutsideBudget) }),
      };
    })
    .filter(({ amount }) => amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, TOP_CATEGORY_COUNT);
};

export const getEligibility = async (
  userId: string,
  workspaceId: string,
  month: string
): Promise<EligibilityResult> => {
  const user = await userRepository.findById(userId);

  if (!user || user.seen?.monthlyReportMonth === month) {
    return { shouldShow: false };
  }

  const [yearStr, monthStr] = month.split('-');
  const year = parseInt(yearStr, 10);
  const monthOneBased = parseInt(monthStr, 10);
  const from = new Date(Date.UTC(year, monthOneBased - 1, 1));
  // The search includes its last moment, and an expense on the 1st is saved at midnight exactly.
  const to = dayjs.utc(from).endOf('month').toDate();

  const transactions = await transactionRepository.findMany(workspaceId, { from, to });

  if (transactions.length === 0) {
    return { shouldShow: false };
  }

  const summaryResult = await getTransactionSummary(workspaceId, {
    year,
    month: monthOneBased - 1,
    accountId: undefined,
    from: undefined,
  });

  const { monthlyIncome, monthlyExpenses } = summaryResult as {
    monthlyIncome: number;
    monthlyExpenses: number;
  };

  const [budgets, categories] = await Promise.all([
    budgetRepository.findMany(workspaceId, { year, month: monthOneBased - 1 }),
    categoryRepository.findMany(workspaceId),
  ]);
  const topCategories = summarizeTopCategories(transactions, categories, budgets);

  const incomeCount = transactions.filter(tx => tx.type === 'Income').length;
  const expenseCount = transactions.filter(
    tx => tx.type === 'Expense' && !tx.isBalancingEntry
  ).length;
  const daysInMonth = dayjs.utc(from).daysInMonth();
  const savingsRate =
    monthlyIncome > 0
      ? Math.round(((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100)
      : 0;

  return {
    shouldShow: true,
    month,
    summary: {
      monthlyIncome,
      monthlyExpenses,
      transactionCount: transactions.length,
      incomeCount,
      expenseCount,
      daysInMonth,
      savingsRate,
      topCategories,
    },
  };
};

export const markSeen = async (userId: string, month: string): Promise<void> => {
  await userRepository.markMonthlyReportSeen(userId, month);
};
