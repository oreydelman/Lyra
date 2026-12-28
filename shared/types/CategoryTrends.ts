import { DefaultCategoryKey } from './defaultCategories';

export type TrendDeltaKind = 'percent' | 'new' | 'smallBase' | 'none';

export type TrendDeltaBasis = 'fullMonth' | 'monthToDate';

export interface TrendDelta {
  kind: TrendDeltaKind;
  percent?: number;
  absolute: number;
  basis: TrendDeltaBasis;
}

export interface CategoryTrendMonth {
  period: string;
  total: number;
  budget: number | null;
  // Umbrellas only: spending of subs without a budget, which the budget doesn't cover.
  outsideBudget?: number;
  delta: TrendDelta;
}

export interface CategoryTrend {
  categoryId: string;
  name: string;
  key?: DefaultCategoryKey;
  color?: string;
  icon?: string;
  months: CategoryTrendMonth[];
  // Umbrellas only, whose own months already add up everything in here.
  subs?: CategoryTrend[];
  // The umbrella's own expenses, listed among its subs under the umbrella's id.
  isGeneral?: boolean;
}

export interface CategoryTrendsResponse {
  periods: string[];
  asOf: string;
  categories: CategoryTrend[];
}
