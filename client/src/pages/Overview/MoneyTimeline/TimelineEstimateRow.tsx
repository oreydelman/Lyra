import { Box, Collapse } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { getBreakdownFrameStyle, getBreakdownStyle } from '@/pages/Overview/MoneyTimeline/styles';
import TimelineEntryButton, {
  TimelineRowState,
} from '@/pages/Overview/MoneyTimeline/TimelineEntryButton';
import { TimelineCardBillDto, TimelineUnspentBudgetDto } from '@/types/CashTimeline';
import { scrollIntoViewIfHidden } from '@/utils/scrollIntoViewIfHidden';

interface TimelineEstimateRowProps extends TimelineRowState {
  entry: TimelineCardBillDto | TimelineUnspentBudgetDto;
  title: string;
  // What the estimate is made of. It opens in place, under the row.
  children: ReactNode;
}

const TimelineEstimateRow = ({ entry, title, children, ...rowState }: TimelineEstimateRowProps) => {
  const { t } = useTranslation('overview');
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <TimelineEntryButton
        {...rowState}
        entry={entry}
        title={title}
        note={
          <Box component="span" sx={{ borderBottom: '1px dashed currentColor' }}>
            {t('timeline.estimate')}
          </Box>
        }
        aria-expanded={isOpen}
        onClick={() => setIsOpen(previous => !previous)}
      />
      <Collapse
        in={isOpen}
        unmountOnExit
        onEntered={scrollIntoViewIfHidden}
        sx={getBreakdownFrameStyle()}
      >
        <Column sx={getBreakdownStyle}>{children}</Column>
      </Collapse>
    </>
  );
};

export default TimelineEstimateRow;
