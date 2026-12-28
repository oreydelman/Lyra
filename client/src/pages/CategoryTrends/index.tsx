import InsightsIcon from '@mui/icons-material/Insights';
import { useMediaQuery, useTheme } from '@mui/material';
import { Column, PageLayout } from '@oreydelman/myui/layout';
import { EmptyState } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import CategoryPills from '@/pages/CategoryTrends/CategoryPills';
import CategoryTrendsEmpty from '@/pages/CategoryTrends/CategoryTrendsEmpty';
import CategoryTrendsError from '@/pages/CategoryTrends/CategoryTrendsError';
import CategoryTrendsSkeleton from '@/pages/CategoryTrends/CategoryTrendsSkeleton';
import ChartTitle from '@/pages/CategoryTrends/ChartTitle';
import MonthSummary from '@/pages/CategoryTrends/MonthSummary';
import RangeSwitch from '@/pages/CategoryTrends/RangeSwitch';
import SubCategoryPills from '@/pages/CategoryTrends/SubCategoryPills';
import TrendChart from '@/pages/CategoryTrends/TrendChart';
import TrendPanelsLayout from '@/pages/CategoryTrends/TrendPanelsLayout';
import TrendTransactions from '@/pages/CategoryTrends/TrendTransactions';
import { useCategoryTrendsPage } from '@/pages/CategoryTrends/useCategoryTrendsPage';

const CategoryTrends = () => {
  const { t } = useTranslation('categoryTrends');
  const theme = useTheme();
  const isStacked = useMediaQuery(theme.breakpoints.down('md'));
  const page = useCategoryTrendsPage();
  const { state, trends, view, pills } = page;

  if (trends.isError) {
    return (
      <PageLayout hasNaturalHeight>
        <CategoryTrendsError message={t('error.trends')} onRetry={() => trends.refetch()} />
      </PageLayout>
    );
  }

  if (trends.isLoading || !view) {
    return (
      <PageLayout hasNaturalHeight={isStacked} spacing={3}>
        <CategoryTrendsSkeleton state={state} />
      </PageLayout>
    );
  }

  if (!page.hasAnySpend) {
    return (
      <PageLayout hasNaturalHeight>
        <CategoryTrendsEmpty />
      </PageLayout>
    );
  }

  return (
    <PageLayout hasNaturalHeight={isStacked} spacing={3}>
      <Column spacing={page.subPills.length > 0 ? 1 : 0} sx={{ flexShrink: 0 }}>
        <CategoryPills
          pills={pills}
          selectedId={view.selectedId}
          onSelect={state.selectCategory}
          ariaLabel={t('pills.ariaLabel')}
        />
        <SubCategoryPills
          pills={page.subPills}
          selectedId={page.selectedSubPillId}
          onSelect={page.selectSubPill}
          ariaLabel={t('pills.subsLabel')}
        />
      </Column>

      {page.selectedHasSpend ? (
        <TrendPanelsLayout
          summary={
            <MonthSummary
              period={view.selectedMonth}
              entry={page.selectedEntry}
              isBudgetASum={page.isWholeUmbrella}
            />
          }
          rangeSwitch={<RangeSwitch value={view.range} onChange={page.selectRange} />}
          chartTitle={<ChartTitle categoryName={page.selectedName} />}
          chart={
            <TrendChart
              rows={page.chartRows}
              selectedPeriod={view.selectedMonth}
              color={view.selected?.color}
              onSelectMonth={state.selectMonth}
            />
          }
          transactions={
            <TrendTransactions
              categoryIds={page.selectedCategoryIds}
              month={view.selectedMonth}
              sort={state.sort}
              onSortChange={state.selectSort}
            />
          }
        />
      ) : (
        <EmptyState
          icon={InsightsIcon}
          title={t('categoryEmpty.title')}
          description={t('categoryEmpty.description')}
        />
      )}
    </PageLayout>
  );
};

export default CategoryTrends;
