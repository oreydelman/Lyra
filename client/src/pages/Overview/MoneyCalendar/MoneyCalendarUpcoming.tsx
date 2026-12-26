import { Divider, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import SectionLayout from '@/components/shared/ui/SectionLayout';
import CalendarEventRow from '@/pages/Overview/MoneyCalendar/CalendarEventRow';
import { SIDE_LIST_SECTION } from '@/pages/Overview/MoneyCalendar/styles';
import { DatedCalendarEvent } from '@/types/TransactionCalendar';

interface MoneyCalendarUpcomingProps {
  title: string;
  emptyText: string;
  events: DatedCalendarEvent[];
}

const MoneyCalendarUpcoming = ({ title, emptyText, events }: MoneyCalendarUpcomingProps) => (
  <SectionLayout {...SIDE_LIST_SECTION} title={title}>
    {events.length === 0 && (
      <Typography variant="body2" color="text.secondary">
        {emptyText}
      </Typography>
    )}
    <Column divider={<Divider />}>
      {events.map(({ date, event }) => (
        <CalendarEventRow key={`${date}-${event.id}`} event={event} date={date} showDate />
      ))}
    </Column>
  </SectionLayout>
);

export default MoneyCalendarUpcoming;
