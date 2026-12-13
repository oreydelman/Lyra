import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Row from '@/components/shared/layout/containers/Row';
import { AnalyticsEventType } from '@/types/Admin';

import ActivityEventDot from './ActivityEventDot';
import { formatEventTime } from './activityTime';
import { buildEventLabel } from './buildEventLabel';
import { getTimelineDotSlotStyle, getTimelineEntryStyle } from './styles';

interface ActivityTimelineEntryProps {
  event: AnalyticsEventType;
  subjectId?: string | null;
  occurredAt: string;
  latestAt: string;
}

const ActivityTimelineEntry = ({ event, subjectId, occurredAt, latestAt }: ActivityTimelineEntryProps) => {
  const { t } = useTranslation('admin');

  return (
    <Row alignItems="center" sx={getTimelineEntryStyle()}>
      <Row justifyContent="center" sx={getTimelineDotSlotStyle()}>
        <ActivityEventDot event={event} />
      </Row>
      <Typography sx={{ flex: 1, minWidth: 0, fontSize: 13 }}>
        {buildEventLabel(t, { event, subjectId })}
      </Typography>
      <Typography
        sx={{ fontSize: 12, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}
      >
        {formatEventTime(occurredAt, latestAt)}
      </Typography>
    </Row>
  );
};

export default ActivityTimelineEntry;
