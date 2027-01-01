import { BudgetListItem, isUmbrellaItem, UnbudgetedCategory } from '@/utils/entities/budget';
import { describeBudgetUsage } from '@/utils/entities/budgetUsage';

export type BudgetInsightKind = 'over' | 'fast' | 'unplanned';

export interface BudgetInsight {
  kind: BudgetInsightKind;
  categoryId: string;
  // The umbrella to open on the way to a sub.
  umbrellaId: string | null;
  name: string;
  amount: number;
}

export interface MonthProgress {
  day: number;
  daysInMonth: number;
}

interface BudgetInsightsOptions {
  items: BudgetListItem[];
  unbudgeted: UnbudgetedCategory[];
  getName: (category: UnbudgetedCategory['category']) => string;
  transactionCounts: Map<string, number>;
  // Null for a month that is not the current one: it has no pace.
  progress: MonthProgress | null;
}

interface WatchedBudget {
  id: string;
  umbrellaId: string | null;
  name: string;
  spent: number;
  limit: number;
}

const INSIGHT_LIMIT = 3;
const FAST_MIN_TRANSACTIONS = 3;
const FAST_MIN_LEAD_PERCENT = 15;
const UNPLANNED_MIN_AMOUNT = 500;
const KINDS: BudgetInsightKind[] = ['over', 'fast', 'unplanned'];

const listWatchedBudgets = (items: BudgetListItem[]): WatchedBudget[] =>
  items.flatMap<WatchedBudget>(item =>
    isUmbrellaItem(item)
      ? item.subs.flatMap(({ id, name, spent, limit, isGeneral }) =>
          limit === null || isGeneral ? [] : [{ id, umbrellaId: item.id, name, spent, limit }]
        )
      : [{ id: item.id, umbrellaId: null, name: item.name, spent: item.spent, limit: item.limit }]
  );

const toInsight = (
  kind: BudgetInsightKind,
  { id, umbrellaId, name, spent, limit }: WatchedBudget
): BudgetInsight => ({
  kind,
  categoryId: id,
  umbrellaId,
  name,
  amount: Math.abs(describeBudgetUsage(spent, limit).left),
});

const measureLead = ({ spent, limit }: WatchedBudget, { day, daysInMonth }: MonthProgress) =>
  (spent / limit - day / daysInMonth) * 100;

const findOverspent = (budgets: WatchedBudget[]) =>
  budgets
    .filter(({ spent, limit }) => describeBudgetUsage(spent, limit).status === 'over')
    .map(budget => toInsight('over', budget))
    .sort((a, b) => b.amount - a.amount);

const findFast = (
  budgets: WatchedBudget[],
  transactionCounts: Map<string, number>,
  progress: MonthProgress
) =>
  budgets
    .filter(
      budget =>
        describeBudgetUsage(budget.spent, budget.limit).left > 0 &&
        (transactionCounts.get(budget.id) ?? 0) >= FAST_MIN_TRANSACTIONS &&
        measureLead(budget, progress) >= FAST_MIN_LEAD_PERCENT
    )
    .sort((a, b) => measureLead(b, progress) - measureLead(a, progress))
    .map(budget => toInsight('fast', budget));

const findUnplanned = (
  unbudgeted: UnbudgetedCategory[],
  getName: BudgetInsightsOptions['getName']
): BudgetInsight[] =>
  unbudgeted
    .filter(({ spent }) => spent >= UNPLANNED_MIN_AMOUNT)
    .map(({ category, spent }) => ({
      kind: 'unplanned',
      categoryId: category._id,
      umbrellaId: null,
      name: getName(category),
      amount: spent,
    }));

// The strongest of each kind gets a place before a second one of the same kind does.
export const listBudgetInsights = ({
  items,
  unbudgeted,
  getName,
  transactionCounts,
  progress,
}: BudgetInsightsOptions): BudgetInsight[] => {
  const budgets = listWatchedBudgets(items);
  const groups = [
    findOverspent(budgets),
    progress ? findFast(budgets, transactionCounts, progress) : [],
    findUnplanned(unbudgeted, getName),
  ];

  return [...groups.flatMap(group => group.slice(0, 1)), ...groups.flatMap(group => group.slice(1))]
    .slice(0, INSIGHT_LIMIT)
    .sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
};
