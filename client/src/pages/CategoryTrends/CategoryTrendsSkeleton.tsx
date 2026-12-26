import { Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { MetricChip } from '@oreydelman/myui/ui';

import CategoryPill from '@/components/features/categories/CategoryPill';
import TransactionPreviewListSkeleton from '@/components/features/transactions/TransactionPreviewList/TransactionPreviewListSkeleton';
import StatLayout from '@/components/shared/ui/StatLayout';
import ChartTitle from '@/pages/CategoryTrends/ChartTitle';
import PillsRow from '@/pages/CategoryTrends/PillsRow';
import RangeSwitch from '@/pages/CategoryTrends/RangeSwitch';
import { getChartFrameStyle, LOADING_ROW_COUNT, MONTH_STAT } from '@/pages/CategoryTrends/styles';
import TrendPanelsLayout from '@/pages/CategoryTrends/TrendPanelsLayout';
import TrendTransactionsSection from '@/pages/CategoryTrends/TrendTransactionsSection';
import { CategoryTrendsPageState } from '@/pages/CategoryTrends/useCategoryTrendsPageState';
import { DEFAULT_RANGE, formatMonthTitle } from '@/utils/entities/categoryTrends';

// Sample names: they only give the pills everyday widths.
const PILL_NAMES = [
  'Food',
  'Transport',
  'Home',
  'Shopping',
  'Food',
  'Transport',
  'Home',
  'Shopping',
];

const CategoryTrendsSkeleton = ({ state }: { state: CategoryTrendsPageState }) => (
  <>
    <PillsRow>
      {PILL_NAMES.map((name, index) => (
        <Skeleton key={index} variant="rounded" sx={{ borderRadius: '40px', flexShrink: 0 }}>
          <CategoryPill name={name} size="small" />
        </Skeleton>
      ))}
    </PillsRow>
    <TrendPanelsLayout
      inert
      summary={
        <StatLayout
          {...MONTH_STAT}
          label={formatMonthTitle(state.month)}
          value={<Skeleton width={128} />}
          valueAction={
            <Skeleton variant="rounded" sx={{ borderRadius: '11px' }}>
              <MetricChip label="+10%" />
            </Skeleton>
          }
        />
      }
      rangeSwitch={
        <RangeSwitch
          value={state.range ?? DEFAULT_RANGE}
          onChange={range => state.selectRange(range, state.month)}
        />
      }
      chartTitle={
        <ChartTitle categoryName={<Skeleton width={48} sx={{ display: 'inline-block' }} />} />
      }
      chart={
        <Column sx={getChartFrameStyle()}>
          <Skeleton variant="rounded" sx={{ flex: 1 }} />
        </Column>
      }
      transactions={
        <TrendTransactionsSection
          month={state.month}
          sort={state.sort}
          onSortChange={state.selectSort}
        >
          <TransactionPreviewListSkeleton rowCount={LOADING_ROW_COUNT} />
        </TrendTransactionsSection>
      }
    />
  </>
);

export default CategoryTrendsSkeleton;
