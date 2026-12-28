import { Skeleton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import { EVENT_DOT_SIZE, getEventDotsRowStyle } from '@/pages/Overview/MoneyCalendar/styles';

const EventDotsSkeleton = () => (
  <Row sx={getEventDotsRowStyle()}>
    <Skeleton variant="circular" width={EVENT_DOT_SIZE} height={EVENT_DOT_SIZE} />
  </Row>
);

export default EventDotsSkeleton;
