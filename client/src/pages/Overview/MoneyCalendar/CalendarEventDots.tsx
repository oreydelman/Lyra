import { Box } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import { getEventDotsRowStyle, getEventDotStyle } from '@/pages/Overview/MoneyCalendar/styles';
import { CalendarEventDto } from '@/types/TransactionCalendar';
import { isIncomeEvent } from '@/utils/entities/calendar';

interface CalendarEventDotsProps {
  events: CalendarEventDto[];
}

const CalendarEventDots = ({ events }: CalendarEventDotsProps) => {
  const hasIncome = events.some(isIncomeEvent);
  const hasCharges = events.some(event => !isIncomeEvent(event));

  return (
    <Row spacing={0.25} sx={getEventDotsRowStyle()}>
      {hasIncome && <Box sx={getEventDotStyle('success')} />}
      {hasCharges && <Box sx={getEventDotStyle('error')} />}
    </Row>
  );
};

export default CalendarEventDots;
