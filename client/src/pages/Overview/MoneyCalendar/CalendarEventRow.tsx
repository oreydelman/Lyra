import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { EVENT_ROW } from '@/pages/Overview/MoneyCalendar/styles';
import { CalendarEventDto } from '@/types/TransactionCalendar';
import { isOpenCardBill, toSignedAmount } from '@/utils/entities/calendar';

interface CalendarEventRowProps {
  event: CalendarEventDto;
  date: string;
  showDate?: boolean;
}

const CalendarEventRow = ({ event, date, showDate = false }: CalendarEventRowProps) => {
  const { t } = useTranslation('overview');

  const title =
    event.kind === 'cardBill'
      ? t('calendar.cardBill', {
          name: event.name,
          lastFour: event.lastFourDigits ? ` •${event.lastFourDigits}` : '',
        })
      : event.name || t(`calendar.unnamed.${event.kind}`);

  const details = [
    showDate && dayjs(date).format('D MMM'),
    event.kind === 'cardBill' &&
      t(isOpenCardBill(event, date, dayjs()) ? 'calendar.purchasesSoFar' : 'calendar.purchases', {
        count: event.transactionCount,
      }),
    event.kind !== 'cardBill' && event.isVirtual && t('calendar.scheduled'),
  ].filter(Boolean);

  return (
    <ListRowLayout
      {...EVENT_ROW}
      title={title}
      subtitle={details.join(' · ')}
      value={<CurrencyText value={toSignedAmount(event)} variant="inherit" hasSign hasColor />}
    />
  );
};

export default CalendarEventRow;
