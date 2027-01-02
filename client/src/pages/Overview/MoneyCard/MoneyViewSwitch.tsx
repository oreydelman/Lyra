import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import Timeline from '@mui/icons-material/Timeline';
import { SegmentedToggle } from '@oreydelman/myui/inputs';
import { useTranslation } from 'react-i18next';

import { MoneyView } from '@/pages/Overview/MoneyCard/useMoneyView';

interface MoneyViewSwitchProps {
  view: MoneyView;
  selectView?: (view: MoneyView) => void;
}

const VIEWS: MoneyView[] = ['calendar', 'timeline'];
const VIEW_ICONS = { calendar: CalendarMonthOutlined, timeline: Timeline };

const MoneyViewSwitch = ({ view, selectView = () => {} }: MoneyViewSwitchProps) => {
  const { t } = useTranslation('overview');

  return (
    <SegmentedToggle
      ariaLabel={t('moneyView.label')}
      options={VIEWS.map(value => ({
        value,
        label: t(`moneyView.${value}`),
        icon: VIEW_ICONS[value],
        iconOnly: true,
      }))}
      value={view}
      onChange={selectView}
      flexShrink={0}
    />
  );
};

export default MoneyViewSwitch;
