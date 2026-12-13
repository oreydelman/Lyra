import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';
import { RecentActivityDto } from '@/types/Admin';

import ActivityTimelineEntry from './ActivityTimelineEntry';
import { getShowMoreButtonStyle, getTimelineStyle } from './styles';

interface ActivityTimelineProps {
  events: RecentActivityDto[];
  latestAt: string;
  visibleEventCount: number;
  onShowMore: () => void;
}

const ActivityTimeline = ({
  events,
  latestAt,
  visibleEventCount,
  onShowMore,
}: ActivityTimelineProps) => {
  const { t } = useTranslation('admin');
  const hiddenEventCount = events.length - visibleEventCount;

  return (
    <Column sx={{ pb: 1.5 }}>
      <Column sx={getTimelineStyle()}>
        {events.slice(0, visibleEventCount).map((event, index) => (
          <ActivityTimelineEntry
            key={`${event.createdAt}-${index}`}
            event={event.event}
            subjectId={event.subjectId}
            occurredAt={event.createdAt}
            latestAt={latestAt}
          />
        ))}
      </Column>

      {hiddenEventCount > 0 && (
        <Button size="small" onClick={onShowMore} sx={getShowMoreButtonStyle()}>
          {t('recent.showMore', { count: hiddenEventCount })}
        </Button>
      )}
    </Column>
  );
};

export default ActivityTimeline;
