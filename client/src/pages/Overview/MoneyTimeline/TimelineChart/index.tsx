import { useTheme } from '@mui/material';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Area,
  ComposedChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import BalanceColors from '@/pages/Overview/MoneyTimeline/TimelineChart/BalanceColors';
import ChartTooltip from '@/pages/Overview/MoneyTimeline/TimelineChart/ChartTooltip';
import DateLabels from '@/pages/Overview/MoneyTimeline/TimelineChart/DateLabels';
import LevelLabels from '@/pages/Overview/MoneyTimeline/TimelineChart/LevelLabels';
import { CHART_MARGIN, getLineColor } from '@/pages/Overview/MoneyTimeline/TimelineChart/styles';
import {
  buildBalanceSteps,
  DatedBalance,
  getBalanceBounds,
  getBalanceStatus,
  TimelineRange,
} from '@/utils/entities/cashTimeline';

interface TimelineChartProps {
  range: TimelineRange;
  lowest: DatedBalance;
  overdraftLimit?: number | null;
  onPointAtDay: (date: string | undefined) => void;
}

const TimelineChart = ({ range, lowest, overdraftLimit, onPointAtDay }: TimelineChartProps) => {
  const theme = useTheme();
  const { t } = useTranslation('overview');
  const colorsId = useId();
  const steps = buildBalanceSteps(range);
  const lowestStep = steps.find(
    ({ date, balance }) => date === lowest.date && balance === lowest.balance
  );
  const dotOutline = { stroke: theme.palette.background.paper, strokeWidth: 2 };
  const colors = `url(#${colorsId})`;

  const pointAtHoveredDay = ({ activeLabel }: { activeLabel?: string | number }) =>
    onPointAtDay(steps.find(({ time }) => time === Number(activeLabel))?.date);

  return (
    <ResponsiveContainer width="100%" height="100%" style={{ direction: 'ltr' }}>
      <ComposedChart
        data={steps}
        margin={CHART_MARGIN}
        aria-label={t('timeline.chart.label')}
        onMouseMove={pointAtHoveredDay}
        onMouseLeave={() => onPointAtDay(undefined)}
      >
        <XAxis hide dataKey="time" type="number" domain={['dataMin', 'dataMax']} />
        <YAxis hide domain={getBalanceBounds(steps, overdraftLimit)} />
        <BalanceColors id={colorsId} overdraftLimit={overdraftLimit} />
        <ReferenceLine y={0} stroke={theme.palette.text.secondary} strokeOpacity={0.45} />
        {typeof overdraftLimit === 'number' && (
          <ReferenceLine
            y={-overdraftLimit}
            stroke={getLineColor(theme, 'pastLimit')}
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
        )}
        <Area
          dataKey="balance"
          type="stepAfter"
          baseValue={0}
          stroke={colors}
          strokeWidth={2.25}
          strokeLinejoin="round"
          fill={colors}
          fillOpacity={0.14}
          activeDot={{ r: 4, fill: colors, ...dotOutline }}
          isAnimationActive={false}
        />
        <ReferenceDot
          x={steps[0].time}
          y={range.currentBalance}
          r={4.5}
          fill={getLineColor(theme, getBalanceStatus(range.currentBalance, overdraftLimit))}
          {...dotOutline}
        />
        {lowestStep && lowest.date !== range.today && (
          <ReferenceDot
            x={lowestStep.time}
            y={lowest.balance}
            r={5.5}
            fill={getLineColor(theme, getBalanceStatus(lowest.balance, overdraftLimit))}
            {...dotOutline}
          />
        )}
        <LevelLabels overdraftLimit={overdraftLimit} />
        <DateLabels today={range.today} lastDay={range.lastDay} lowestDay={lowest.date} />
        <Tooltip
          content={<ChartTooltip steps={steps} />}
          cursor={{ stroke: theme.palette.text.primary, strokeOpacity: 0.5 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
};

export default TimelineChart;
