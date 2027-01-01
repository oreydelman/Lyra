import { Dayjs } from 'dayjs';

import MoneyCalendarSkeleton from '@/pages/Overview/MoneyCalendar/MoneyCalendarSkeleton';
import MoneyCardLayout from '@/pages/Overview/MoneyCard/MoneyCardLayout';
import MoneyViewSwitch from '@/pages/Overview/MoneyCard/MoneyViewSwitch';
import { readMoneyView } from '@/pages/Overview/MoneyCard/useMoneyView';
import MoneyTimelineSkeleton from '@/pages/Overview/MoneyTimeline/MoneyTimelineSkeleton';
import MoneyTimelineTitle from '@/pages/Overview/MoneyTimeline/MoneyTimelineTitle';
import { FIRST_TIMELINE_MONTHS } from '@/utils/entities/cashTimeline';

// The Overview opens on the current month, which always has both views.
const MoneyCardSkeleton = ({ month }: { month: Dayjs }) => {
  const view = readMoneyView();
  const isTimeline = view === 'timeline';

  return (
    <MoneyCardLayout
      title={
        isTimeline ? (
          <MoneyTimelineTitle monthCount={FIRST_TIMELINE_MONTHS} />
        ) : (
          month.format('MMMM')
        )
      }
      viewSwitch={<MoneyViewSwitch view={view} />}
    >
      {isTimeline ? (
        <MoneyTimelineSkeleton month={month} />
      ) : (
        <MoneyCalendarSkeleton month={month} />
      )}
    </MoneyCardLayout>
  );
};

export default MoneyCardSkeleton;
