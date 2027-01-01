import { collectUmbrellaIds, listSubsOf, totalUmbrella } from '@lyra/shared';

import { BudgetDto } from '@/types/Budget';
import { CategoryDto } from '@/types/Category';
import { TransactionDto } from '@/types/Transaction';

export interface BudgetCategoryItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  spent: number;
  limit: number;
  percent: number;
}

export interface UmbrellaSubItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  spent: number;
  // Null when the sub has no budget this month.
  limit: number | null;
  // The umbrella's own expenses, listed among its subs.
  isGeneral: boolean;
}

export interface UmbrellaBudgetItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  // What counts toward the budget, or everything when there is no budget at all.
  spent: number;
  limit: number | null;
  percent: number;
  left: number | null;
  outside: { spent: number; names: string[] } | null;
  overspentNames: string[];
  subs: UmbrellaSubItem[];
}

export type BudgetListItem = BudgetCategoryItem | UmbrellaBudgetItem;

export const isUmbrellaItem = (item: BudgetListItem): item is UmbrellaBudgetItem => 'subs' in item;

interface BudgetListOptions {
  categories: CategoryDto[];
  spentMap: Map<string, number>;
  budgets: BudgetDto[];
  getName: (category: CategoryDto) => string;
  generalName: string;
}

export interface PreviousMonth {
  year: number;
  month: number;
}

export const computePreviousMonth = (year: number, month: number): PreviousMonth => {
  if (month === 0) {
    return { year: year - 1, month: 11 };
  }

  return { year, month: month - 1 };
};

export const computeBudgetUsagePercentChange = (
  currentSpent: number,
  currentLimit: number,
  prevSpent: number,
  prevLimit: number
): number | null => {
  if (prevLimit === 0 || currentLimit === 0) {
    return null;
  }

  const currentUsage = (currentSpent / currentLimit) * 100;
  const prevUsage = (prevSpent / prevLimit) * 100;
  const change = Math.round(currentUsage - prevUsage);

  if (isNaN(change)) {
    return null;
  }

  return change;
};

export const calculateCategorySpent = (transactions: TransactionDto[]): Map<string, number> => {
  const map = new Map<string, number>();

  transactions.forEach(tx => {
    if (tx.category?.type === 'Expense') {
      const id = tx.category._id;
      map.set(id, (map.get(id) ?? 0) + tx.amount);
    }
  });

  return map;
};

export const transformAndSortCategoriesWithBudgets = (
  categories: CategoryDto[],
  spentMap: Map<string, number>,
  budgets: BudgetDto[],
  getName: (c: CategoryDto) => string = c => c.name
): BudgetCategoryItem[] => {
  const budgetMap = new Map(budgets.map(b => [b.categoryId, b.limit]));

  return categories
    .filter(c => c.type === 'Expense' && budgetMap.has(c._id))
    .map(c => {
      const spent = spentMap.get(c._id) ?? 0;
      const limit = budgetMap.get(c._id)!;
      const percent = (spent / limit) * 100;

      return {
        id: c._id,
        name: getName(c),
        icon: c.icon,
        color: c.color,
        spent,
        limit,
        percent,
      };
    })
    .sort((a, b) => b.percent - a.percent);
};

const GENERAL_LOOK = { icon: 'MoreHoriz', color: '#9ca3af' };

const isOverBudget = ({ spent, limit }: Pick<UmbrellaSubItem, 'spent' | 'limit'>) =>
  limit !== null && spent > limit;

const usageOf = ({ spent, limit }: UmbrellaSubItem) => (limit ? spent / limit : 0);

// The fullest budget first, then the subs without one by what they cost, then the general part.
const byImportance = (a: UmbrellaSubItem, b: UmbrellaSubItem) =>
  Number(a.isGeneral) - Number(b.isGeneral) ||
  Number(a.limit === null) - Number(b.limit === null) ||
  usageOf(b) - usageOf(a) ||
  b.spent - a.spent;

const buildUmbrellaItem = (
  umbrella: CategoryDto,
  { categories, spentMap, budgets, getName, generalName }: BudgetListOptions
): UmbrellaBudgetItem => {
  const figuresOf = (id: string) => ({
    spent: spentMap.get(id) ?? 0,
    limit: budgets.find(({ categoryId }) => categoryId === id)?.limit ?? null,
  });
  const subs: UmbrellaSubItem[] = listSubsOf(categories, umbrella._id).map(sub => ({
    id: sub._id,
    name: getName(sub),
    icon: sub.icon,
    color: sub.color,
    ...figuresOf(sub._id),
    isGeneral: false,
  }));
  // Only a month from before it became an umbrella can still hold a budget of its own.
  const general: UmbrellaSubItem = {
    id: umbrella._id,
    name: generalName,
    ...GENERAL_LOOK,
    ...figuresOf(umbrella._id),
    isGeneral: true,
  };
  const toFigures = ({ spent, limit }: UmbrellaSubItem) => ({ spent, budget: limit });
  const totals = totalUmbrella(toFigures(general), subs.map(toFigures));
  const isGeneralShown = general.spent !== 0 || general.limit !== null;
  const outsideNames = subs
    .filter(({ limit, spent }) => limit === null && spent !== 0)
    .map(({ name }) => name);
  const spent = totals.budget === null ? totals.spent : totals.spentInBudget;
  const isOver = totals.left !== null && totals.left < 0;

  return {
    id: umbrella._id,
    name: getName(umbrella),
    icon: umbrella.icon,
    color: umbrella.color,
    spent,
    limit: totals.budget,
    percent: totals.budget ? (spent / totals.budget) * 100 : 0,
    left: totals.left,
    outside:
      totals.budget !== null && outsideNames.length > 0
        ? { spent: totals.spentOutsideBudget, names: outsideNames }
        : null,
    overspentNames: isOver ? [] : subs.filter(isOverBudget).map(({ name }) => name),
    subs: [...subs, ...(isGeneralShown ? [general] : [])].sort(byImportance),
  };
};

// Regular categories with a budget, and umbrellas with a budget or with spending. An umbrella
// without any budget has nothing to compare, so it comes last.
export const buildBudgetList = (options: BudgetListOptions): BudgetListItem[] => {
  const { categories, spentMap, budgets, getName } = options;
  const umbrellaIds = collectUmbrellaIds(categories);
  const regular = categories.filter(({ _id, parentId }) => !parentId && !umbrellaIds.has(_id));
  const umbrellas = categories
    .filter(({ _id }) => umbrellaIds.has(_id))
    .map(umbrella => buildUmbrellaItem(umbrella, options));

  const withBudget: BudgetListItem[] = [
    ...transformAndSortCategoriesWithBudgets(regular, spentMap, budgets, getName),
    ...umbrellas.filter(({ limit }) => limit !== null),
  ];
  const withoutBudget = umbrellas.filter(({ limit, spent }) => limit === null && spent !== 0);

  return [
    ...withBudget.sort((a, b) => b.percent - a.percent),
    ...withoutBudget.sort((a, b) => b.spent - a.spent),
  ];
};

// How many rows the list will have, known before the transactions arrive.
export const countBudgetRows = (categories: CategoryDto[], budgets: BudgetDto[]) => {
  const parentById = new Map(categories.map(({ _id, parentId }) => [_id, parentId]));

  return new Set(budgets.map(({ categoryId }) => parentById.get(categoryId) ?? categoryId)).size;
};

export interface UnbudgetedCategory {
  category: CategoryDto;
  spent: number;
}

// Umbrellas and their subs are left out: an umbrella shows its own subs.
export const listUnbudgetedCategories = (
  categories: CategoryDto[],
  spentMap: Map<string, number>,
  budgets: BudgetDto[]
): UnbudgetedCategory[] => {
  const umbrellaIds = collectUmbrellaIds(categories);
  const budgetedIds = new Set(budgets.map(({ categoryId }) => categoryId));

  return categories
    .filter(
      ({ _id, type, parentId }) =>
        type === 'Expense' && !parentId && !umbrellaIds.has(_id) && !budgetedIds.has(_id)
    )
    .map(category => ({ category, spent: spentMap.get(category._id) ?? 0 }))
    .filter(({ spent }) => spent > 0)
    .sort((a, b) => b.spent - a.spent);
};
