import { CategoryTrend, CategoryTrendsResponse, fromCents } from '@lyra/shared';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import * as budgetRepository from '../../repositories/budgetRepository';
import * as categoryRepository from '../../repositories/categoryRepository';
import * as recurringTemplateRepository from '../../repositories/recurringTemplateRepository';
import * as transactionRepository from '../../repositories/transactionRepository';
import { GetCategoryTrendsQuery } from '../../schemas/transactionSchemas';
import { buildCategoryTrends, getTrendsFetchWindow } from './buildCategoryTrends';
import { buildVirtualTransactions, occurrenceMonthRange } from './buildVirtualTransactions';

dayjs.extend(utc);

// Matches the +3h shift the dashboard summary uses so "today" agrees across endpoints.
const nowForUser = () => dayjs.utc().add(3, 'hours').toDate();

const toDisplayUnits = (trends: CategoryTrendsResponse): CategoryTrendsResponse => ({
  ...trends,
  categories: trends.categories.map(toDisplayTrend),
});

const toDisplayTrend = (trend: CategoryTrend): CategoryTrend => ({
  ...trend,
  months: trend.months.map(month => ({
    ...month,
    total: fromCents(month.total),
    budget: month.budget === null ? null : fromCents(month.budget),
    ...(month.outsideBudget !== undefined && { outsideBudget: fromCents(month.outsideBudget) }),
    delta: { ...month.delta, absolute: fromCents(month.delta.absolute) },
  })),
  ...(trend.subs && { subs: trend.subs.map(toDisplayTrend) }),
});

export const getCategoryTrends = async (
  workspaceId: string,
  { endYear, endMonth, months, accountId }: GetCategoryTrendsQuery
) => {
  const { from, to } = getTrendsFetchWindow(endYear, endMonth, months);

  const [transactions, templates, budgets, categories] = await Promise.all([
    transactionRepository.findExpensesInRange(workspaceId, from, to, accountId),
    recurringTemplateRepository.findActiveForDateRangePopulated(workspaceId, from, to),
    budgetRepository.findInYearRange(workspaceId, from.getUTCFullYear(), to.getUTCFullYear()),
    categoryRepository.findByType(workspaceId, 'Expense'),
  ]);

  const { fromMonth, toMonth } = occurrenceMonthRange(from, to);
  const occupiedOccurrences = await transactionRepository.findOccurrenceMonths(
    workspaceId,
    templates.map(template => String(template._id)),
    fromMonth,
    toMonth
  );
  const virtual = buildVirtualTransactions(templates, transactions, from, to, occupiedOccurrences);

  const trends = buildCategoryTrends({
    transactions: [...transactions, ...virtual],
    budgets,
    categories,
    endYear,
    endMonth,
    months,
    now: nowForUser(),
    accountId,
  });

  return toDisplayUnits(trends);
};
