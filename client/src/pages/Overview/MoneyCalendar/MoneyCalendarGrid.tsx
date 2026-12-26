import { Box, Typography } from '@mui/material';
import dayjs, { Dayjs } from 'dayjs';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import CalendarDayCell from '@/pages/Overview/MoneyCalendar/CalendarDayCell';
import { getCalendarGridStyle, WEEKDAY_ROW_HEIGHT } from '@/pages/Overview/MoneyCalendar/styles';
import { CalendarDayDto } from '@/types/TransactionCalendar';
import { countCalendarWeeks, findDay, listVisibleDays } from '@/utils/entities/calendar';

interface MoneyCalendarGridProps {
  month: Dayjs;
  days: CalendarDayDto[];
  today?: Dayjs;
  selectedDate?: string;
  hasTooltips?: boolean;
  selectDay?: (date: string) => void;
  // Stands in for every day's own dots while the events load.
  dots?: ReactNode;
}

const SUNDAY = dayjs('2023-01-01');

const buildWeekdayLabels = (language: string) => {
  const formatter = new Intl.DateTimeFormat(language, { weekday: 'narrow' });

  return Array.from({ length: 7 }, (_, index) =>
    formatter.format(SUNDAY.add(index, 'day').toDate())
  );
};

const MoneyCalendarGrid = ({
  month,
  days,
  today = dayjs(),
  selectedDate,
  hasTooltips = false,
  selectDay,
  dots,
}: MoneyCalendarGridProps) => {
  const { i18n } = useTranslation();

  return (
    <Box sx={getCalendarGridStyle(countCalendarWeeks(month))}>
      {buildWeekdayLabels(i18n.language).map((label, index) => (
        <Typography
          key={index}
          variant="caption"
          color="text.secondary"
          lineHeight={`${WEEKDAY_ROW_HEIGHT}px`}
        >
          {label}
        </Typography>
      ))}
      {listVisibleDays(month).map(day => {
        const date = day.format('YYYY-MM-DD');

        return (
          <CalendarDayCell
            key={date}
            day={day}
            details={findDay(days, date)}
            isToday={day.isSame(today, 'day')}
            isPast={day.isBefore(today, 'day')}
            isOutsideMonth={!day.isSame(month, 'month')}
            isSelected={date === selectedDate}
            hasTooltip={hasTooltips}
            selectDay={selectDay}
            dots={dots}
          />
        );
      })}
    </Box>
  );
};

export default MoneyCalendarGrid;
