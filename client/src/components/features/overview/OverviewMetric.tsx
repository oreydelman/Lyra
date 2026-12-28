import { SvgIconComponent } from '@mui/icons-material';
import { Box } from '@mui/material';

import { getMetricIconStyle, METRIC_ROW } from '@/components/features/overview/styles';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';

export interface OverviewMetricProps {
  icon: SvgIconComponent;
  value: number;
  label: string;
  color: 'success' | 'error' | 'warning' | 'info';
  hasColor?: boolean;
  hasSign?: boolean;
}

const OverviewMetric = ({
  icon: Icon,
  value,
  label,
  color,
  hasColor,
  hasSign,
}: OverviewMetricProps) => (
  <ListRowLayout
    {...METRIC_ROW}
    icon={
      <Box sx={getMetricIconStyle()}>
        <Icon color={color} />
      </Box>
    }
    title={
      <CurrencyText
        value={value}
        variant="inherit"
        isAnimated
        hasColor={hasColor}
        hasSign={hasSign}
      />
    }
    subtitle={label}
  />
);

export default OverviewMetric;
