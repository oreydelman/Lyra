import { CategoryTrend, CategoryTrendsResponse } from '@lyra/shared';

import * as readModel from '../readModel';
import { loadReference, WorkspaceReference } from './reference';
import {
  defineTool,
  formatYearMonth,
  nowInLyraTime,
  parseYearMonth,
  roundMoney,
  SUB_CATEGORIES_NOTICE,
  toIsoDay,
  UNTRUSTED_TEXT_NOTICE,
  yearMonthArg,
} from './toolKit';

const TOP_CATEGORY_COUNT = 5;
const UPCOMING_LIMIT = 15;

export const getOverview = defineTool({
  name: 'getOverview',
  title: 'Financial overview',
  description:
    'Start here. One-call snapshot of the connected Lyra workspace: currency, household members, accounts and balances, ' +
    "the month's income/expenses/net, budget status per category, top spending categories, active " +
    'goals, the next 30 days of upcoming bills and income, and the category / account / payment-method ' +
    'names other tools accept as filters. Amounts are in the workspace currency. ' +
    SUB_CATEGORIES_NOTICE +
    "An umbrella's budget is the sum of its subs' budgets; what subs without a budget spent is " +
    'spentWithoutBudget and is not part of spent or remaining. ' +
    UNTRUSTED_TEXT_NOTICE,
  inputSchema: {
    month: yearMonthArg.describe('Month to summarize as YYYY-MM. Defaults to the current month.'),
  },
  run: async ({ month }, { userId, workspaceId, access }) => {
    const period = parseYearMonth(month);
    const today = toIsoDay(nowInLyraTime());

    const [workspace, reference, summary, trends, goals, calendar, members] = await Promise.all([
      readModel.findWorkspace(workspaceId),
      loadReference(workspaceId),
      readModel.getMonthSummary(workspaceId, {
        year: period.year,
        month: period.monthIndex,
        accountId: undefined,
        from: undefined,
      }),
      readModel.getCategoryTrends(workspaceId, {
        endYear: period.year,
        endMonth: period.monthIndex,
        months: 1,
        accountId: undefined,
      }),
      readModel.listGoals(userId, workspaceId, { status: 'active' }),
      readModel.getCashflowCalendar(workspaceId, { from: today, to: today }),
      access.details ? readModel.findMembers(workspaceId) : undefined,
    ]);

    const monthTotals = Array.isArray(summary) ? undefined : summary;
    const income = monthTotals?.monthlyIncome ?? 0;
    const expenses = monthTotals?.monthlyExpenses ?? 0;

    return {
      workspace: { name: workspace.name, type: workspace.type, currency: workspace.currency },
      members: members?.map(member => ({
        name: member.name,
        role: member.role,
        isConnectedUser: member.userId === userId,
      })),
      month: formatYearMonth(period),
      totals: { income, expenses, net: roundMoney(income - expenses) },
      accounts: presentAccounts(reference),
      budgets: presentBudgets(trends, reference),
      topExpenseCategories: presentTopCategories(trends, reference),
      activeGoals: goals.map(goal => ({
        name: goal.name,
        targetAmount: goal.targetAmount,
        currentValue: goal.currentValue,
        targetDate: toIsoDay(new Date(goal.targetDate)),
      })),
      upcoming: calendar.upcoming.slice(0, UPCOMING_LIMIT).map(({ date, event }) => ({
        date: date.slice(0, 10),
        name: event.name,
        kind: event.kind,
        amount: event.amount,
        isRecurring: event.isVirtual,
      })),
      filterOptions: presentFilterOptions(reference),
    };
  },
});

const presentAccounts = (reference: WorkspaceReference) =>
  reference.accounts.map(({ account }) => ({
    name: account.name,
    institution: account.institution ?? null,
    balance: roundMoney(account.balance / 100),
    currency: account.currency ?? null,
    isPrimary: account.isPrimary,
  }));

const latestMonthOf = (category: CategoryTrend) => category.months[category.months.length - 1];

const presentBudgets = (trends: CategoryTrendsResponse, reference: WorkspaceReference) =>
  trends.categories
    .filter(category => latestMonthOf(category)?.budget != null)
    .map(category => ({
      ...presentBudget(category, category.name),
      ...(category.subs && { subCategories: presentSubBudgets(category.subs, reference) }),
    }));

const presentBudget = (category: CategoryTrend, name: string) => {
  const { total, budget, outsideBudget = 0 } = latestMonthOf(category);
  const limit = budget ?? 0;
  const spent = roundMoney(total - outsideBudget);

  return {
    category: name,
    spent,
    budget: limit,
    remaining: roundMoney(limit - spent),
    percentUsed: limit > 0 ? Math.round((spent / limit) * 100) : null,
    ...(outsideBudget > 0 && { spentWithoutBudget: outsideBudget }),
  };
};

const presentSubBudgets = (subs: CategoryTrend[], reference: WorkspaceReference) =>
  subs
    .map(sub => ({ sub, name: reference.nameOf(sub.categoryId) ?? sub.name }))
    .filter(({ sub }) => latestMonthOf(sub).total > 0 || latestMonthOf(sub).budget !== null)
    .map(({ sub, name }) =>
      latestMonthOf(sub).budget === null
        ? { category: name, spent: latestMonthOf(sub).total, budget: null }
        : presentBudget(sub, name)
    );

const presentTopCategories = (trends: CategoryTrendsResponse, reference: WorkspaceReference) =>
  trends.categories
    .map(category => ({
      category: category.name,
      spent: latestMonthOf(category)?.total ?? 0,
      ...(category.subs && {
        subCategories: category.subs
          .filter(sub => latestMonthOf(sub).total > 0)
          .map(sub => ({
            category: reference.nameOf(sub.categoryId) ?? sub.name,
            spent: latestMonthOf(sub).total,
          })),
      }),
    }))
    .filter(category => category.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, TOP_CATEGORY_COUNT);

const presentFilterOptions = (reference: WorkspaceReference) => ({
  expenseCategories: reference.categories.filter(c => c.type === 'Expense').map(c => c.name),
  incomeCategories: reference.categories.filter(c => c.type === 'Income').map(c => c.name),
  savingsCategories: reference.categories.filter(c => c.type === 'Savings').map(c => c.name),
  accounts: reference.accounts.map(a => a.name),
  paymentMethods: reference.paymentMethods.map(p => p.name),
});
