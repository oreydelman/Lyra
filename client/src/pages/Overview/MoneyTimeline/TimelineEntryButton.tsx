import { ButtonBase, ButtonBaseProps } from '@mui/material';
import { ReactNode } from 'react';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { getAmountStyle, getTimelineRowStyle } from '@/pages/Overview/MoneyTimeline/styles';
import TimelineBalance from '@/pages/Overview/MoneyTimeline/TimelineBalance';
import TimelineDate from '@/pages/Overview/MoneyTimeline/TimelineDate';
import TimelineRowCells from '@/pages/Overview/MoneyTimeline/TimelineRowCells';
import { CashTimelineEntryDto } from '@/types/CashTimeline';
import { BalanceStatus } from '@/utils/entities/cashTimeline';

export interface TimelineRowState {
  status: BalanceStatus;
  isDateShown: boolean;
  isHighlighted: boolean;
}

interface TimelineEntryButtonProps extends TimelineRowState, Omit<ButtonBaseProps, 'title'> {
  entry: CashTimelineEntryDto;
  title: string;
  note?: ReactNode;
}

const TimelineEntryButton = ({
  entry: { date, amount, balance },
  title,
  note,
  status,
  isDateShown,
  isHighlighted,
  ...buttonProps
}: TimelineEntryButtonProps) => (
  <ButtonBase {...buttonProps} sx={getTimelineRowStyle(isHighlighted)}>
    <TimelineRowCells
      date={<TimelineDate date={date} isShown={isDateShown} />}
      title={title}
      detail={
        <>
          <CurrencyText value={amount} variant="inherit" hasSign sx={getAmountStyle(amount)} />
          {note && <> · {note}</>}
        </>
      }
      balance={<TimelineBalance balance={balance} status={status} />}
    />
  </ButtonBase>
);

export default TimelineEntryButton;
