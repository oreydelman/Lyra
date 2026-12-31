import { Box } from '@mui/material';
import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import {
  getChartFrameStyle,
  getListColumnStyle,
  getSummaryColumnStyle,
  getTimelineContentStyle,
  getTimelineFrameStyle,
  getTimelineRowsStyle,
} from '@/pages/Overview/MoneyTimeline/styles';

interface MoneyTimelineLayoutProps {
  weekCount: number;
  lowestPoint: ReactNode;
  chart: ReactNode;
  rows: ReactNode;
  footer?: ReactNode;
}

const MoneyTimelineLayout = ({
  weekCount,
  lowestPoint,
  chart,
  rows,
  footer,
}: MoneyTimelineLayoutProps) => (
  <Column sx={getTimelineFrameStyle(weekCount)}>
    <ScrollableColumn sx={getTimelineContentStyle}>
      <Column sx={getSummaryColumnStyle}>
        {lowestPoint}
        <Column sx={getChartFrameStyle}>{chart}</Column>
      </Column>
      <ScrollableColumn sx={getListColumnStyle}>
        <Box sx={getTimelineRowsStyle}>{rows}</Box>
        {footer}
      </ScrollableColumn>
    </ScrollableColumn>
  </Column>
);

export default MoneyTimelineLayout;
