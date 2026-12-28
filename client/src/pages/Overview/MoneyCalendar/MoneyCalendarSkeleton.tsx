import { Divider, Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import dayjs, { Dayjs } from 'dayjs';
import { useTranslation } from 'react-i18next';

import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import SkeletonText from '@/components/shared/ui/SkeletonText';
import EventDotsSkeleton from '@/pages/Overview/MoneyCalendar/EventDotsSkeleton';
import MoneyCalendarGrid from '@/pages/Overview/MoneyCalendar/MoneyCalendarGrid';
import MoneyCalendarHeader from '@/pages/Overview/MoneyCalendar/MoneyCalendarHeader';
import MoneyCalendarLayout from '@/pages/Overview/MoneyCalendar/MoneyCalendarLayout';
import { getSideTitleKey, SIDE_LIST_LIMIT } from '@/pages/Overview/MoneyCalendar/sideList';
import {
  DAY_BALANCE_ROW,
  DAY_SECTION,
  EVENT_ROW,
  SIDE_LIST_SECTION,
} from '@/pages/Overview/MoneyCalendar/styles';
import { keepDateInView } from '@/utils/entities/calendar';

interface MoneyCalendarSkeletonProps {
  month: Dayjs;
  selectedDate?: string;
}

// The dates are known without the server, so the grid is the real one; only the money is missing.
const MoneyCalendarSkeleton = ({ month, selectedDate }: MoneyCalendarSkeletonProps) => {
  const { t } = useTranslation('overview');
  const today = dayjs();
  const visibleDate = keepDateInView(selectedDate ?? today.format('YYYY-MM-DD'), month);
  const isFutureDate = visibleDate > today.format('YYYY-MM-DD');

  return (
    <MoneyCalendarLayout
      header={<MoneyCalendarHeader month={month} remainingTotal={null} />}
      grid={
        <MoneyCalendarGrid month={month} days={[]} today={today} dots={<EventDotsSkeleton />} />
      }
      dayDetails={
        <SectionLayout {...DAY_SECTION} title={dayjs(visibleDate).format('dddd, D MMMM')}>
          <SkeletonText variant="body2" width="45%" sx={{ py: 0.5 }} />
          <Divider sx={{ my: 0.5 }} />
          <ListRowLayout
            {...DAY_BALANCE_ROW}
            title={t(isFutureDate ? 'calendar.projectedBalance' : 'calendar.endOfDayBalance')}
            value={<Skeleton width={64} />}
          />
        </SectionLayout>
      }
      sideList={
        <SectionLayout
          {...SIDE_LIST_SECTION}
          title={t(getSideTitleKey(month.isBefore(today, 'month')))}
        >
          <Column divider={<Divider />}>
            {Array.from({ length: SIDE_LIST_LIMIT }, (_, index) => (
              <ListRowSkeleton
                key={index}
                {...EVENT_ROW}
                titleWidth={96}
                subtitleWidth={64}
                valueWidth={48}
              />
            ))}
          </Column>
        </SectionLayout>
      }
    />
  );
};

export default MoneyCalendarSkeleton;
