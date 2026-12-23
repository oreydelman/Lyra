import { Box, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import {
  getMarkerPillStyle,
  getMarkerStyle,
  getTimelineTrackStyle,
  getTimelineZoneStyle,
} from '@/pages/Blog/CreditCardBillingCycle/visuals/styles';
import { TimelineContent } from '@/pages/Blog/CreditCardBillingCycle/visuals/types';

interface TimelineProps {
  timeline: TimelineContent;
}

const describeTimeline = ({ title, markers, zone }: TimelineContent) =>
  [title, ...markers.map(marker => `${marker.label} ${marker.day}`), zone?.label]
    .filter(Boolean)
    .join(', ');

const Timeline = ({ timeline }: TimelineProps) => {
  const { title, markers, zone } = timeline;

  return (
    <Column spacing={1} role="img" aria-label={describeTimeline(timeline)}>
      <Typography sx={{ fontWeight: 600, color: 'text.primary' }}>{title}</Typography>
      <Box sx={getTimelineTrackStyle()}>
        {zone && (
          <Box sx={getTimelineZoneStyle(zone)}>
            <Typography variant="caption" sx={{ color: 'text.primary', textAlign: 'center' }}>
              {zone.label}
            </Typography>
          </Box>
        )}
        {markers.map(marker => (
          <Box key={marker.label} sx={getMarkerStyle(marker.position)}>
            <Box component="span" sx={getMarkerPillStyle(marker.kind)}>
              {marker.day}
            </Box>
            <Typography variant="caption" color="text.secondary" noWrap>
              {marker.label}
            </Typography>
          </Box>
        ))}
      </Box>
    </Column>
  );
};

export default Timeline;
