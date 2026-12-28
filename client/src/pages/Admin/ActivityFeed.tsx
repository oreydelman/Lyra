import { Box, Divider, List, Typography } from '@mui/material';
import { ErrorState } from '@oreydelman/myui';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import ActivityFeedSkeleton from './ActivityFeedSkeleton';
import ActivityGroupRow from './ActivityGroupRow';
import ActivitySingleRow from './ActivitySingleRow';
import ShowMoreButton from './ShowMoreButton';
import { getActivityDividerStyle, getActivityListStyle } from './styles';
import { useExpandedActivityGroups } from './useExpandedActivityGroups';
import { useVisibleActivity } from './useVisibleActivity';

interface ActivityFeedProps {
  initialGroupCount: number;
}

const ActivityFeed = ({ initialGroupCount }: ActivityFeedProps) => {
  const { t } = useTranslation('admin');
  const { groups, isLoading, isError, refetch, isFetchingNextPage, hasMoreGroups, showMoreGroups } =
    useVisibleActivity(initialGroupCount);
  const { getGroupView, toggleGroup, showMoreEvents } = useExpandedActivityGroups();

  if (isLoading) {
    return <ActivityFeedSkeleton rowCount={initialGroupCount} />;
  }

  if (isError) {
    return <ErrorState message={t('recent.error')} onRetry={refetch} />;
  }

  if (groups.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t('recent.empty')}
      </Typography>
    );
  }

  return (
    <Column gap={1}>
      <List disablePadding sx={getActivityListStyle()}>
        {groups.map((group, index) => (
          <Box key={group.id}>
            {group.events.length > 1 ? (
              <ActivityGroupRow
                group={group}
                isExpanded={getGroupView(group).isExpanded}
                visibleEventCount={getGroupView(group).visibleEventCount}
                onToggle={() => toggleGroup(group)}
                onShowMore={() => showMoreEvents(group)}
              />
            ) : (
              <ActivitySingleRow group={group} />
            )}

            {index < groups.length - 1 && (
              <Divider variant="inset" component="li" sx={getActivityDividerStyle()} />
            )}
          </Box>
        ))}
      </List>

      {hasMoreGroups && <ShowMoreButton onClick={showMoreGroups} isLoading={isFetchingNextPage} />}
    </Column>
  );
};

export default ActivityFeed;
