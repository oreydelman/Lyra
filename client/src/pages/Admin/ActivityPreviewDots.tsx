import { SxProps, Theme } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import { RecentActivityDto } from '@/types/Admin';

import ActivityEventDot from './ActivityEventDot';

const MAX_PREVIEW_DOTS = 5;

interface ActivityPreviewDotsProps {
  events: RecentActivityDto[];
  sx: SxProps<Theme>;
}

const ActivityPreviewDots = ({ events, sx }: ActivityPreviewDotsProps) => (
  <Row alignItems="center" spacing={0.5} sx={sx}>
    {events.slice(0, MAX_PREVIEW_DOTS).map((event, index) => (
      <ActivityEventDot key={`${event.createdAt}-${index}`} event={event.event} />
    ))}
  </Row>
);

export default ActivityPreviewDots;
