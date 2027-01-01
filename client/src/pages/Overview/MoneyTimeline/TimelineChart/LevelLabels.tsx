import { useTranslation } from 'react-i18next';
import { usePlotArea, useYAxisScale } from 'recharts';

import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import ChartLabel from '@/pages/Overview/MoneyTimeline/TimelineChart/ChartLabel';

const SPACE_ABOVE_LINE = 5;
const LABEL_HEIGHT = 15;

// Names the zero line and the overdraft limit's line. When they are too close for two labels, only
// the limit keeps its own.
const LevelLabels = ({ overdraftLimit }: { overdraftLimit?: number | null }) => {
  const { t } = useTranslation('overview');
  const formatAmount = useCurrencyFormatter();
  const plotArea = usePlotArea();
  const getY = useYAxisScale();

  if (!plotArea || !getY) {
    return null;
  }

  const x = plotArea.x + plotArea.width;
  const zeroY = getY(0) ?? 0;

  if (typeof overdraftLimit !== 'number') {
    return <ChartLabel x={x} y={zeroY - SPACE_ABOVE_LINE} text="0" isRightAligned />;
  }

  const limitY = getY(-overdraftLimit) ?? 0;
  const hasRoomForBoth = limitY - zeroY >= LABEL_HEIGHT;

  return (
    <>
      {hasRoomForBoth && (
        <ChartLabel x={x} y={zeroY - SPACE_ABOVE_LINE} text="0" isRightAligned />
      )}
      <ChartLabel
        x={x}
        y={(hasRoomForBoth ? limitY : zeroY) - SPACE_ABOVE_LINE}
        text={t('timeline.limit', { amount: formatAmount(-overdraftLimit) })}
        isRightAligned
      />
    </>
  );
};

export default LevelLabels;
