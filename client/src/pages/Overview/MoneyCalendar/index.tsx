import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useTransactionCalendar } from '@/hooks/entities/useTransactionCalendar';
import CalendarDayDetails from '@/pages/Overview/MoneyCalendar/CalendarDayDetails';
import MoneyCalendarGrid from '@/pages/Overview/MoneyCalendar/MoneyCalendarGrid';
import MoneyCalendarHeader from '@/pages/Overview/MoneyCalendar/MoneyCalendarHeader';
import MoneyCalendarLayout from '@/pages/Overview/MoneyCalendar/MoneyCalendarLayout';
import MoneyCalendarSkeleton from '@/pages/Overview/MoneyCalendar/MoneyCalendarSkeleton';
import MoneyCalendarUpcoming from '@/pages/Overview/MoneyCalendar/MoneyCalendarUpcoming';
import { getSideTitleKey, SIDE_LIST_LIMIT } from '@/pages/Overview/MoneyCalendar/sideList';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';
import {
  findDay,
  isInMonth,
  keepDateInView,
  selectEventsFrom,
  selectLargestEvents,
  sumSignedAmounts,
} from '@/utils/entities/calendar';

const MoneyCalendar = () => {
  const { t } = useTranslation('overview');
  const { date, account } = useOverviewFilters();
  const { days, upcoming, isLoading } = useTransactionCalendar(date, account?._id);
  const isSmallScreen = useIsSmallScreen();
  const today = dayjs();
  const [selectedDate, setSelectedDate] = useState(today.format('YYYY-MM-DD'));

  const isPastMonth = date.isBefore(today, 'month');
  const sideTitle = t(getSideTitleKey(isPastMonth));
  const visibleSelectedDate = keepDateInView(selectedDate, date);

  if (isLoading) {
    return <MoneyCalendarSkeleton month={date} selectedDate={selectedDate} />;
  }

  const isCurrentMonth = date.isSame(today, 'month');
  const monthDays = days.filter(day => isInMonth(day.date, date));
  const hasAnyEvents = monthDays.some(day => day.events.length > 0);
  const remainingEvents = isPastMonth
    ? []
    : selectEventsFrom(monthDays, isCurrentMonth ? today.format('YYYY-MM-DD') : '');
  const remainingTotal = remainingEvents.length > 0 ? sumSignedAmounts(remainingEvents) : null;
  const sideEvents = isPastMonth
    ? selectLargestEvents(monthDays, SIDE_LIST_LIMIT)
    : (isCurrentMonth ? upcoming : remainingEvents).slice(0, SIDE_LIST_LIMIT);
  const emptyText = isCurrentMonth
    ? t('calendar.nothingNext30Days')
    : t(hasAnyEvents ? 'calendar.nothingLeft' : 'calendar.empty');

  return (
    <MoneyCalendarLayout
      header={<MoneyCalendarHeader month={date} remainingTotal={remainingTotal} />}
      grid={
        isSmallScreen ? (
          <MoneyCalendarGrid
            month={date}
            days={days}
            today={today}
            selectedDate={visibleSelectedDate}
            selectDay={setSelectedDate}
          />
        ) : (
          <MoneyCalendarGrid month={date} days={days} today={today} hasTooltips />
        )
      }
      dayDetails={<CalendarDayDetails day={findDay(days, visibleSelectedDate)} />}
      sideList={
        <MoneyCalendarUpcoming title={sideTitle} emptyText={emptyText} events={sideEvents} />
      }
    />
  );
};

export default MoneyCalendar;
