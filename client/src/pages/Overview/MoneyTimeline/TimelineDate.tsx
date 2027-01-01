import { Box, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Column } from '@oreydelman/myui/layout';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import { CELL_PADDING } from '@/pages/Overview/MoneyTimeline/styles';

interface TimelineDateProps {
  date: string;
  // Only the first row of a day shows the date; the others still say it to a screen reader.
  isShown: boolean;
}

const TimelineDate = ({ date, isShown }: TimelineDateProps) => {
  const { t } = useTranslation('overview');
  const day = dayjs(date);

  return (
    <Column alignItems="center" sx={{ py: CELL_PADDING }}>
      <Box component="span" sx={visuallyHidden}>
        {day.format(t('timeline.dateFormat'))}
      </Box>
      {isShown && (
        <>
          <Typography aria-hidden fontSize="1.0625rem" fontWeight={600} lineHeight={1.2}>
            {day.format('D')}
          </Typography>
          <Typography aria-hidden variant="caption" color="text.secondary" lineHeight={1.2}>
            {day.format('ddd')}
          </Typography>
        </>
      )}
    </Column>
  );
};

export default TimelineDate;
