import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { RecentActivityDto } from '@/types/Admin';

import ActivityPreviewDots from './ActivityPreviewDots';
import { getActionCountPillStyle } from './styles';

interface ActivityGroupSummaryProps {
  events: RecentActivityDto[];
}

const ActivityGroupSummary = ({ events }: ActivityGroupSummaryProps) => {
  const { t } = useTranslation('admin');

  return (
    <Row alignItems="center" spacing={1.5} flexShrink={0}>
      <ActivityPreviewDots events={events} sx={{ display: { xs: 'none', md: 'flex' } }} />
      <Typography sx={getActionCountPillStyle()}>
        {t('recent.actionCount', { count: events.length })}
      </Typography>
    </Row>
  );
};

export default ActivityGroupSummary;
