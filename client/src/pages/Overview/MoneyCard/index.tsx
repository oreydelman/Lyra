import { Column } from '@oreydelman/myui/layout';
import dayjs from 'dayjs';
import { useState } from 'react';

import MoneyCalendar from '@/pages/Overview/MoneyCalendar';
import CalendarStillToCome from '@/pages/Overview/MoneyCalendar/CalendarStillToCome';
import MoneyCardLayout from '@/pages/Overview/MoneyCard/MoneyCardLayout';
import MoneyViewSwitch from '@/pages/Overview/MoneyCard/MoneyViewSwitch';
import { getViewEntranceStyle } from '@/pages/Overview/MoneyCard/styles';
import { MoneyView, useMoneyView } from '@/pages/Overview/MoneyCard/useMoneyView';
import MoneyTimeline from '@/pages/Overview/MoneyTimeline';
import MoneyTimelineTitle from '@/pages/Overview/MoneyTimeline/MoneyTimelineTitle';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';
import { FIRST_TIMELINE_MONTHS, TIMELINE_MONTHS_STEP } from '@/utils/entities/cashTimeline';

const MoneyCard = () => {
  const { date } = useOverviewFilters();
  const { view, selectView } = useMoneyView();
  const [hasSwitched, setHasSwitched] = useState(false);
  const [monthCount, setMonthCount] = useState(FIRST_TIMELINE_MONTHS);

  // Nothing is still expected in a past month, so it only has the calendar.
  const hasTimeline = !date.isBefore(dayjs(), 'month');
  const isTimeline = hasTimeline && view === 'timeline';

  const switchView = (next: MoneyView) => {
    setHasSwitched(true);
    selectView(next);
  };

  const showMoreMonths = () => setMonthCount(count => count + TIMELINE_MONTHS_STEP);

  return (
    <MoneyCardLayout
      title={
        isTimeline ? <MoneyTimelineTitle monthCount={monthCount} /> : date.format('MMMM')
      }
      detail={!isTimeline && <CalendarStillToCome />}
      viewSwitch={hasTimeline && <MoneyViewSwitch view={view} selectView={switchView} />}
    >
      <Column
        key={isTimeline ? 'timeline' : 'calendar'}
        flex={1}
        sx={hasSwitched ? getViewEntranceStyle() : undefined}
      >
        {isTimeline ? (
          <MoneyTimeline monthCount={monthCount} showMoreMonths={showMoreMonths} />
        ) : (
          <MoneyCalendar />
        )}
      </Column>
    </MoneyCardLayout>
  );
};

export default MoneyCard;
