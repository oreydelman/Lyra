import { TrendDelta } from '@lyra/shared';
import { useTheme } from '@mui/material';
import { MetricChip } from '@oreydelman/myui/ui';

import { getTrendColor, getTrendIcon } from '@/components/shared/ui/trendColor';
import { useTrendDeltaLabel } from '@/hooks/business/useTrendDeltaLabel';

interface TrendBadgeProps {
  delta: TrendDelta;
}

const TrendBadge = ({ delta }: TrendBadgeProps) => {
  const theme = useTheme();
  const getLabel = useTrendDeltaLabel();
  const label = getLabel(delta);

  if (!label) {
    return null;
  }

  return (
    <MetricChip
      label={label.text}
      color={getTrendColor(label.direction, theme)}
      icon={getTrendIcon(label.direction)}
      tooltip={label.tooltip}
      isLtr
    />
  );
};

export default TrendBadge;
