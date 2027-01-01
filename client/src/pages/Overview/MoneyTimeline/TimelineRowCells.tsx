import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { CELL_PADDING, DETAIL_TEXT } from '@/pages/Overview/MoneyTimeline/styles';

interface TimelineRowCellsProps {
  date: ReactNode;
  title: ReactNode;
  detail: ReactNode;
  balance: ReactNode;
}

const TimelineRowCells = ({ date, title, detail, balance }: TimelineRowCellsProps) => (
  <>
    {date}
    <Column minWidth={0} sx={{ py: CELL_PADDING }}>
      <Typography
        component="div"
        variant="body2"
        fontWeight={500}
        lineHeight={1.35}
        sx={{ overflowWrap: 'anywhere' }}
      >
        {title}
      </Typography>
      <Typography component="div" {...DETAIL_TEXT} color="text.secondary">
        {detail}
      </Typography>
    </Column>
    {balance}
  </>
);

export default TimelineRowCells;
