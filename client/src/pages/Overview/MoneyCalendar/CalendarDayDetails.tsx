import { Divider, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import CalendarEventRow from '@/pages/Overview/MoneyCalendar/CalendarEventRow';
import { DAY_BALANCE_ROW, DAY_SECTION } from '@/pages/Overview/MoneyCalendar/styles';
import { CalendarDayDto } from '@/types/TransactionCalendar';

interface CalendarDayDetailsProps {
  day: CalendarDayDto;
}

const CalendarDayDetails = ({ day }: CalendarDayDetailsProps) => {
  const { date, events, balance, isProjected } = day;
  const { t } = useTranslation('overview');

  return (
    <SectionLayout {...DAY_SECTION} title={dayjs(date).format('dddd, D MMMM')}>
      {events.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ py: 0.5 }}>
          {t('calendar.nothingScheduled')}
        </Typography>
      )}
      {events.map(event => (
        <CalendarEventRow key={event.id} event={event} date={date} />
      ))}
      {balance !== null && (
        <>
          <Divider sx={{ my: 0.5 }} />
          <ListRowLayout
            {...DAY_BALANCE_ROW}
            title={t(isProjected ? 'calendar.projectedBalance' : 'calendar.endOfDayBalance')}
            value={<CurrencyText value={balance} variant="inherit" />}
          />
        </>
      )}
    </SectionLayout>
  );
};

export default CalendarDayDetails;
