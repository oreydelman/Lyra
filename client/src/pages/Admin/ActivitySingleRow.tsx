import { ListItem } from '@mui/material';
import { useTranslation } from 'react-i18next';

import ActivityEventChip from './ActivityEventChip';
import ActivityUserSummary from './ActivityUserSummary';
import { buildEventLabel } from './buildEventLabel';
import { ActivityGroup } from './groupActivity';
import { getActivityRowStyle } from './styles';

interface ActivitySingleRowProps {
  group: ActivityGroup;
}

const ActivitySingleRow = ({ group }: ActivitySingleRowProps) => {
  const { t } = useTranslation('admin');
  const { event, subjectId } = group.events[0];

  return (
    <ListItem sx={getActivityRowStyle()}>
      <ActivityUserSummary
        userName={group.userName}
        userAvatar={group.userAvatar}
        latestAt={group.latestAt}
      />
      <ActivityEventChip event={event} label={buildEventLabel(t, { event, subjectId })} />
    </ListItem>
  );
};

export default ActivitySingleRow;
