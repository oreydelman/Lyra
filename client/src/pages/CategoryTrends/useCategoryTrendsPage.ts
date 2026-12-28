import {
  CategoryTrend,
  CategoryTrendsResponse,
  expandUmbrellaIds,
  joinCategoryPath,
  TrendDelta,
} from '@lyra/shared';
import { usePageHeader } from '@oreydelman/myui/shell';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useCategoryTrendsViewTracking } from '@/hooks/analytics/useCategoryTrendsViewTracking';
import { useCategories } from '@/hooks/entities/useCategories';
import { useCategoryTrends } from '@/hooks/entities/useCategoryTrends';
import { useCategoryTrendsPageState } from '@/pages/CategoryTrends/useCategoryTrendsPageState';
import { getCategoryDisplayName } from '@/utils/entities/category';
import {
  buildChartRows,
  buildPlaceholderTrend,
  clampMonth,
  defaultRangeFor,
  findMonthEntry,
  findTrend,
  sortCategoriesForMonth,
  TrendRange,
} from '@/utils/entities/categoryTrends';

const TRENDS_MONTHS = 12;
const NO_DELTA: TrendDelta = { kind: 'none', absolute: 0, basis: 'fullMonth' };

// The pill that stands for a whole umbrella has no category of its own.
const WHOLE_UMBRELLA_PILL = '';

export interface TrendPill {
  id: string;
  name: string;
  color?: string;
  icon?: string;
  delta: TrendDelta;
}

const buildView = (
  data: CategoryTrendsResponse,
  state: ReturnType<typeof useCategoryTrendsPageState>,
  fallbackCategory: CategoryTrend | undefined
) => {
  const { periods } = data;
  const ordered = sortCategoriesForMonth(data.categories, clampMonth(state.orderMonth, periods));
  const wantedId = state.categoryId ?? ordered[0]?.categoryId;
  const { top = fallbackCategory, sub } = findTrend(ordered, wantedId, state.subId);
  const month = clampMonth(state.month, periods);
  const range: TrendRange = state.range ?? defaultRangeFor(month, periods);
  const visiblePeriods = periods.slice(-range);
  const selectedMonth = clampMonth(month, visiblePeriods);

  return {
    ordered,
    selectedId: top?.categoryId ?? wantedId,
    top,
    sub,
    // What the chart, the figures and the list are about.
    selected: sub ?? top,
    selectedMonth,
    range,
    visiblePeriods,
    periods,
  };
};

export const useCategoryTrendsPage = () => {
  const { t } = useTranslation('categoryTrends');
  const { t: tCategories } = useTranslation('categories');
  const state = useCategoryTrendsPageState();
  const trends = useCategoryTrends(state.currentMonth, TRENDS_MONTHS);
  const { categories } = useCategories();

  usePageHeader(t('pageTitle'));
  useCategoryTrendsViewTracking();

  const view = useMemo(() => {
    if (!trends.data) {
      return null;
    }

    const knownCategory = categories.find(category => category._id === state.categoryId);
    const fallbackCategory = knownCategory
      ? buildPlaceholderTrend(
          {
            categoryId: knownCategory._id,
            name: knownCategory.name,
            key: knownCategory.key,
            color: knownCategory.color,
            icon: knownCategory.icon,
          },
          trends.data.periods
        )
      : undefined;

    return buildView(trends.data, state, fallbackCategory);
    // state is rebuilt on every render; its primitives are the real dependencies.
  }, [
    trends.data,
    categories,
    state.categoryId,
    state.subId,
    state.month,
    state.range,
    state.orderMonth,
  ]);

  const nameOf = (category: CategoryTrend) =>
    category.isGeneral ? tCategories('general') : getCategoryDisplayName(category, tCategories);

  const toPill = (category: CategoryTrend): TrendPill => ({
    id: category.categoryId,
    name: nameOf(category),
    color: category.color,
    icon: category.isGeneral ? 'MoreHoriz' : category.icon,
    delta: findMonthEntry(category, view?.selectedMonth ?? '')?.delta ?? NO_DELTA,
  });

  const pills = useMemo(() => view?.ordered.map(toPill) ?? [], [view, tCategories]);

  const subPills = useMemo(() => {
    if (!view?.top?.subs) {
      return [];
    }

    return [
      { ...toPill(view.top), id: WHOLE_UMBRELLA_PILL, name: t('pills.whole') },
      ...view.top.subs.map(toPill),
    ];
  }, [view, t, tCategories]);

  const chartRows = useMemo(
    () => (view?.selected ? buildChartRows(view.selected, view.visiblePeriods) : []),
    [view]
  );

  const selectedEntry = view?.selected
    ? findMonthEntry(view.selected, view.selectedMonth)
    : undefined;
  const hasAnySpend = (trends.data?.categories.length ?? 0) > 0;
  const selectedHasSpend = view?.selected?.months.some(entry => entry.total > 0) ?? false;

  const selectedCategoryIds = useMemo(() => {
    if (view?.sub) {
      return [view.sub.categoryId];
    }

    return view?.selectedId ? expandUmbrellaIds(categories, [view.selectedId]) : [];
  }, [view, categories]);

  useEffect(() => {
    if (!state.categoryId && view?.selectedId) {
      state.selectCategory(view.selectedId);
    }
  }, [state.categoryId, view?.selectedId]);

  const selectRange = (next: TrendRange) => {
    const nextPeriods = view?.periods.slice(-next) ?? [];

    state.selectRange(next, clampMonth(view?.selectedMonth ?? state.month, nextPeriods));
  };

  const topName = view?.top ? nameOf(view.top) : '';

  return {
    state,
    trends,
    view,
    pills,
    subPills,
    selectedSubPillId: view?.sub?.categoryId ?? WHOLE_UMBRELLA_PILL,
    selectSubPill: (id: string) => state.selectSub(id === WHOLE_UMBRELLA_PILL ? null : id),
    chartRows,
    selectedEntry,
    selectedCategoryIds,
    hasAnySpend,
    selectedHasSpend,
    isWholeUmbrella: !!view?.top?.subs && !view.sub,
    selectedName: view?.sub ? joinCategoryPath(topName, nameOf(view.sub)) : topName,
    selectRange,
  };
};
