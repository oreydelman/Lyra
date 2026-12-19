import BarChartIcon from '@mui/icons-material/BarChart';
import DonutLargeIcon from '@mui/icons-material/DonutLarge';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useTranslation } from 'react-i18next';

export type CategoriesChartType = 'bar' | 'donut';

interface ChartTypeSwitchProps {
  value: CategoriesChartType;
  onChange: (value: CategoriesChartType) => void;
}

const ICON_SIZE = 14;
const buttonSx = { p: 0.25, border: 0, borderRadius: 1, lineHeight: 0 };

// Lyra-only (not MyUI): MyUI's SegmentedToggle is text-only and this is a tiny icon switch.
const ChartTypeSwitch = ({ value, onChange }: ChartTypeSwitchProps) => {
  const { t } = useTranslation('overview');

  const selectChartType = (_: unknown, next: CategoriesChartType | null) => {
    if (next) {
      onChange(next);
    }
  };

  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={value}
      onChange={selectChartType}
      aria-label={t('topSpendingCategories.chartType')}
    >
      <ToggleButton value="bar" aria-label={t('topSpendingCategories.barChart')} sx={buttonSx}>
        <BarChartIcon sx={{ fontSize: ICON_SIZE }} />
      </ToggleButton>
      <ToggleButton value="donut" aria-label={t('topSpendingCategories.donutChart')} sx={buttonSx}>
        <DonutLargeIcon sx={{ fontSize: ICON_SIZE }} />
      </ToggleButton>
    </ToggleButtonGroup>
  );
};

export default ChartTypeSwitch;
