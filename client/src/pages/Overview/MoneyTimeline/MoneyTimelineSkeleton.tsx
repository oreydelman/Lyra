import { Box, Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import dayjs, { Dayjs } from 'dayjs';

import SkeletonText from '@/components/shared/ui/SkeletonText';
import MoneyTimelineLayout from '@/pages/Overview/MoneyTimeline/MoneyTimelineLayout';
import { getBalanceCellStyle, getTimelineRowStyle } from '@/pages/Overview/MoneyTimeline/styles';
import TimelineRowCells from '@/pages/Overview/MoneyTimeline/TimelineRowCells';
import TimelineToday from '@/pages/Overview/MoneyTimeline/TimelineToday';
import { countCalendarWeeks } from '@/utils/entities/calendar';

const LOADING_ROW_COUNT = 5;

const MoneyTimelineSkeleton = ({ month }: { month: Dayjs }) => {
  const balance = (
    <Column sx={getBalanceCellStyle('positive', false)}>
      <Skeleton width={56} />
    </Column>
  );

  return (
    <MoneyTimelineLayout
      weekCount={countCalendarWeeks(month)}
      lowestPoint={<SkeletonText fontSize="1.1875rem" lineHeight={1.3} width="75%" />}
      chart={<Skeleton variant="rounded" width="100%" height="100%" />}
      rows={
        <>
          <TimelineToday today={dayjs().format('YYYY-MM-DD')} balance={balance} />
          {Array.from({ length: LOADING_ROW_COUNT }, (_, index) => (
            <Box key={index} sx={getTimelineRowStyle()}>
              <TimelineRowCells
                date={<Skeleton width={24} sx={{ m: 'auto' }} />}
                title={<Skeleton width={96} />}
                detail={<Skeleton width={64} />}
                balance={balance}
              />
            </Box>
          ))}
        </>
      }
    />
  );
};

export default MoneyTimelineSkeleton;
