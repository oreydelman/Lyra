import { DefaultCategoryKey, TrendDelta } from '@lyra/shared';
import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Fade,
  Grid,
  Typography,
  useTheme,
} from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';

import Row from '@/components/shared/layout/containers/Row';
import { getTrendColor } from '@/components/shared/ui/trendColor';
import ViewAllLink from '@/components/shared/ui/ViewAllLink';
import { useTrendDeltaLabel } from '@/hooks/business/useTrendDeltaLabel';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { DASHBOARD_CARD_PADDING } from '@/pages/Overview/styles';
import BarValueLabel from '@/pages/Overview/TopSpendingCategories/BarValueLabel';
import CategoriesDonut from '@/pages/Overview/TopSpendingCategories/CategoriesDonut';
import CategoryAxisTick from '@/pages/Overview/TopSpendingCategories/CategoryAxisTick';
import ChartTypeSwitch, {
  CategoriesChartType,
} from '@/pages/Overview/TopSpendingCategories/ChartTypeSwitch';

interface TopCategoriesContentProps {
  chartData: {
    id: string;
    key?: DefaultCategoryKey;
    name: string;
    amount: number;
    color: string | undefined;
  }[];
  deltas?: Record<string, TrendDelta>;
  isLoading?: boolean;
  onBarClick?: (categoryId: string) => void;
  viewAllUrl?: string;
}

interface BarClickPayload {
  id?: string;
}

const ROW_HEIGHT = 44;
const MAX_BAR_THICKNESS = 28;

const TopCategoriesChart = ({
  chartData,
  deltas = {},
  isLoading,
  onBarClick,
  viewAllUrl,
}: TopCategoriesContentProps) => {
  const theme = useTheme();
  const [chartType, setChartType] = useState<CategoriesChartType>('bar');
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

  const chartHeight = dataset.length * ROW_HEIGHT;

  return (
    <Grid size={{ xs: 12, md: 6, lg: 4 }} sx={{ display: 'flex', minHeight: 0 }}>
      <Card
        sx={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flex: 1,
          minHeight: 0,
        }}
      >
        <CardContent
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minHeight: 0,
            position: 'relative',
            p: DASHBOARD_CARD_PADDING,
            '&:last-child': { pb: DASHBOARD_CARD_PADDING },
          }}
        >
          <Row
            alignItems="center"
            justifyContent="space-between"
            columnGap={1}
            sx={{ mb: 2.5, flexShrink: 0 }}
          >
            <Row alignItems="center" columnGap={1.25} sx={{ minWidth: 0 }}>
              <Typography variant="h5" color="text.primary" sx={{ minWidth: 0 }}>
                {t('topSpendingCategories.title')}
              </Typography>
              <ChartTypeSwitch value={chartType} onChange={setChartType} />
            </Row>
            {viewAllUrl && (
              <ViewAllLink to={viewAllUrl} label={t('topSpendingCategories.viewAll')} />
            )}
          </Row>
          <Box
            sx={{
              flex: 1,
              minHeight: chartHeight,
              display: 'flex',
              alignItems: 'center',
              '& *:focus:not(:focus-visible)': { outline: 'none' },
            }}
          >
            {chartType === 'donut' ? (
              <CategoriesDonut data={dataset} />
            ) : (
              <ResponsiveContainer width="100%" height={'100%'} style={{ direction: 'ltr' }}>
                <BarChart
                  layout="vertical"
                  data={dataset}
                  margin={{ top: 0, right: 64, bottom: 0, left: 0 }}
                  barCategoryGap="30%"
                >
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={84}
                    tick={
                      <CategoryAxisTick
                        colors={dataset.map(entry => entry.color)}
                        captions={captions}
                      />
                    }
                    axisLine={false}
                    tickLine={false}
                  />
                  <Bar
                    dataKey="amount"
                    maxBarSize={MAX_BAR_THICKNESS}
                    fill={theme.palette.primary.main}
                    radius={[0, 6, 6, 0]}
                    activeBar={false}
                    onClick={onBarClick ? handleBarClick : undefined}
                    style={onBarClick ? { cursor: 'pointer' } : undefined}
                  >
                    <LabelList dataKey="amount" content={<BarValueLabel />} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </Box>
          {isLoading && (
            <Fade in={isLoading}>
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backdropFilter: 'blur(2px)',
                  bgcolor: 'rgba(0,0,0,0.15)',
                  borderRadius: 2,
                }}
              >
                <CircularProgress size={36} thickness={4} />
              </Box>
            </Fade>
          )}
        </CardContent>
      </Card>
    </Grid>
  );
};

export default TopCategoriesChart;
