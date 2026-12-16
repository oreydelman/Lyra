import { SegmentedToggle } from '@oreydelman/myui/inputs';
import { useTranslation } from 'react-i18next';

import { RANGE_OPTIONS, TrendRange } from '@/utils/entities/categoryTrends';

interface RangeSwitchProps {
  value: TrendRange;
  onChange: (range: TrendRange) => void;
}

const RangeSwitch = ({ value, onChange }: RangeSwitchProps) => {
  const { t } = useTranslation('categoryTrends');
  const options = RANGE_OPTIONS.map(option => ({
    value: String(option),
    label: t('range.option', { count: option }),
  }));
  const selectRange = (range: string) => onChange(Number(range) as TrendRange);

  return (
    <SegmentedToggle
      options={options}
      value={String(value)}
      onChange={selectRange}
      ariaLabel={t('range.label')}
    />
  );
};

export default RangeSwitch;
