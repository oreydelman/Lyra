import { DefaultCategoryKey, TrendDelta } from '@lyra/shared';
import { useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';

import { getTrendColor } from '@/components/shared/ui/trendColor';
import { useTrendDeltaLabel } from '@/hooks/business/useTrendDeltaLabel';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import BarValueLabel from '@/pages/Overview/TopSpendingCategories/BarValueLabel';
import CategoryAxisTick from '@/pages/Overview/TopSpendingCategories/CategoryAxisTick';
import {
  BAR_GAP_PERCENT,
  BAR_RADIUS,
  MAX_BAR_THICKNESS,
  NAME_AXIS_WIDTH,
  VALUE_MARGIN,
} from '@/pages/Overview/TopSpendingCategories/chartGeometry';
import TopCategoriesCard from '@/pages/Overview/TopSpendingCategories/TopCategoriesCard';

interface TopCategoriesContentProps {
  chartData: {
    id: string;
    key?: DefaultCategoryKey;
    name: string;
    amount: number;
    color: string | undefined;
  }[];
  deltas?: Record<string, TrendDelta>;
  onBarClick?: (categoryId: string) => void;
  viewAllUrl?: string;
}

interface BarClickPayload {
  id?: string;
}

const TopCategoriesChart = ({
  chartData,
  deltas = {},
  onBarClick,
  viewAllUrl,
}: TopCategoriesContentProps) => {
  const theme = useTheme();
  const { t } = useTranslation('overview');
  const getCategoryName = useCategoryName();
  const getDeltaLabel = useTrendDeltaLabel();

  const handleBarClick = (payload: BarClickPayload) => {
    if (!onBarClick || !payload.id) {
      return;
    }

    onBarClick(payload.id);
  };

  const dataset = [...chartData]
    .sort((a, b) => b.amount - a.amount)
    .map(item => ({
      id: item.id,
      name: getCategoryName(item as any),
      amount: item.amount,
      color: item.color ?? theme.palette.grey[500],
    }));

  const captions = dataset.map(item => {
    const label = deltas[item.id] ? getDeltaLabel(deltas[item.id]) : null;

    return label
      ? {
          text: label.compactText,
          color: getTrendColor(label.direction, theme),
          description: `${label.text} ${label.tooltip}`,
        }
      : null;
  });

  return (
    <TopCategoriesCard viewAllUrl={viewAllUrl} rowCount={dataset.length}>
      <ResponsiveContainer width="100%" height={'100%'} style={{ direction: 'ltr' }}>
        <BarChart
          aria-label={t('topSpendingCategories.title')}
          layout="vertical"
          data={dataset}
          margin={{ top: 0, right: VALUE_MARGIN, bottom: 0, left: 0 }}
          barCategoryGap={`${BAR_GAP_PERCENT}%`}
        >
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            width={NAME_AXIS_WIDTH}
            tick={
              <CategoryAxisTick colors={dataset.map(entry => entry.color)} captions={captions} />
            }
            axisLine={false}
            tickLine={false}
          />
          <Bar
            dataKey="amount"
            maxBarSize={MAX_BAR_THICKNESS}
            fill={theme.palette.primary.main}
            radius={[0, BAR_RADIUS, BAR_RADIUS, 0]}
            activeBar={false}
            onClick={onBarClick ? handleBarClick : undefined}
            style={onBarClick ? { cursor: 'pointer' } : undefined}
          >
            <LabelList dataKey="amount" content={<BarValueLabel />} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </TopCategoriesCard>
  );
};

export default TopCategoriesChart;
