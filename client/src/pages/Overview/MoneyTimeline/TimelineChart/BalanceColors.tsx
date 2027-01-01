import { useTheme } from '@mui/material';
import { usePlotArea, useYAxisScale } from 'recharts';

import { getLineColor } from '@/pages/Overview/MoneyTimeline/TimelineChart/styles';

interface BalanceColorsProps {
  id: string;
  overdraftLimit?: number | null;
}

// Colors the line by height: ordinary above zero, amber below it and red past the overdraft limit.
const BalanceColors = ({ id, overdraftLimit }: BalanceColorsProps) => {
  const theme = useTheme();
  const plotArea = usePlotArea();
  const getY = useYAxisScale();

  if (!plotArea || !getY) {
    return null;
  }

  const getOffset = (balance: number) => ((getY(balance) ?? 0) - plotArea.y) / plotArea.height;
  const zero = getOffset(0);
  const limit = typeof overdraftLimit === 'number' ? getOffset(-overdraftLimit) : 1;

  return (
    <defs>
      <linearGradient
        id={id}
        gradientUnits="userSpaceOnUse"
        x1={0}
        x2={0}
        y1={plotArea.y}
        y2={plotArea.y + plotArea.height}
      >
        <stop offset={zero} stopColor={getLineColor(theme, 'positive')} />
        <stop offset={zero} stopColor={getLineColor(theme, 'belowZero')} />
        <stop offset={limit} stopColor={getLineColor(theme, 'belowZero')} />
        <stop offset={limit} stopColor={getLineColor(theme, 'pastLimit')} />
      </linearGradient>
    </defs>
  );
};

export default BalanceColors;
