import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { getTimelineRowStyle } from '@/pages/Overview/MoneyTimeline/styles';
import TimelineDate from '@/pages/Overview/MoneyTimeline/TimelineDate';
import TimelineRowCells from '@/pages/Overview/MoneyTimeline/TimelineRowCells';

interface TimelineTodayProps {
  today: string;
  balance: ReactNode;
  isHighlighted?: boolean;
}

const TimelineToday = ({ today, balance, isHighlighted }: TimelineTodayProps) => {
  const { t } = useTranslation('overview');

  return (
    <Box sx={getTimelineRowStyle(isHighlighted)}>
      <TimelineRowCells
        date={<TimelineDate date={today} isShown />}
        title={t('timeline.today')}
        detail={t('timeline.balanceNow')}
        balance={balance}
      />
    </Box>
  );
};

export default TimelineToday;
