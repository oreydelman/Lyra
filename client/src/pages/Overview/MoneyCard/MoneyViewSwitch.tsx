import { SegmentedToggle } from '@oreydelman/myui/inputs';
import { useTranslation } from 'react-i18next';

import { MoneyView } from '@/pages/Overview/MoneyCard/useMoneyView';

interface MoneyViewSwitchProps {
  view: MoneyView;
  selectView?: (view: MoneyView) => void;
}

const VIEWS: MoneyView[] = ['calendar', 'timeline'];

const MoneyViewSwitch = ({ view, selectView = () => {} }: MoneyViewSwitchProps) => {
  const { t } = useTranslation('overview');

  return (
    <SegmentedToggle
      ariaLabel={t('moneyView.label')}
      options={VIEWS.map(value => ({ value, label: t(`moneyView.${value}`) }))}
      value={view}
      onChange={selectView}
      equalWidth
      flexShrink={0}
    />
  );
};

export default MoneyViewSwitch;
