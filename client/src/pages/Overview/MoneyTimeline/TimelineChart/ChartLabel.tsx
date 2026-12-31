import { useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { LABEL_FONT_SIZE } from '@/pages/Overview/MoneyTimeline/TimelineChart/styles';

interface ChartLabelProps {
  x: number;
  y: number;
  text: string;
  isBold?: boolean;
  // Ends at x instead of being centered on it.
  isRightAligned?: boolean;
}

const ChartLabel = ({ x, y, text, isBold = false, isRightAligned = false }: ChartLabelProps) => {
  const { palette } = useTheme();
  const { i18n } = useTranslation();
  const direction = i18n.dir();
  // In a right-to-left text the start is its right edge.
  const rightAnchor = direction === 'rtl' ? 'start' : 'end';

  return (
    <text
      x={x}
      y={y}
      direction={direction}
      textAnchor={isRightAligned ? rightAnchor : 'middle'}
      fontSize={LABEL_FONT_SIZE}
      fontWeight={isBold ? 700 : 400}
      fill={isBold ? palette.text.primary : palette.text.secondary}
      stroke={palette.background.paper}
      strokeWidth={3}
      paintOrder="stroke"
      pointerEvents="none"
    >
      {text}
    </text>
  );
};

export default ChartLabel;
