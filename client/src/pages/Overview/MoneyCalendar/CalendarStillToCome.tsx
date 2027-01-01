import { Typography } from '@mui/material';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { useTransactionCalendar } from '@/hooks/entities/useTransactionCalendar';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';
import { selectRemainingEvents, sumSignedAmounts } from '@/utils/entities/calendar';

const CalendarStillToCome = () => {
  const { t } = useTranslation('overview');
  const { date, account } = useOverviewFilters();
  const { days } = useTransactionCalendar(date, account?._id);
  const remainingEvents = selectRemainingEvents(days, date, dayjs());

  if (remainingEvents.length === 0) {
    return null;
  }

  return (
    <Typography variant="caption" color="text.secondary">
      {t('calendar.stillToCome')}{' '}
      <CurrencyText
        value={sumSignedAmounts(remainingEvents)}
        variant="caption"
        fontWeight={600}
        hasSign
        hasColor
      />
    </Typography>
  );
};

export default CalendarStillToCome;
