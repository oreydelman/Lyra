import { LAST_DAY_OF_MONTH } from '@lyra/shared';
import { Box, ButtonBase, useTheme } from '@mui/material';
import { KeyboardEvent, useRef } from 'react';

import {
  getDayCellStyle,
  getDayGridStyle,
} from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator/styles';

const DAYS_IN_WEEK = 7;
const DAYS = Array.from({ length: LAST_DAY_OF_MONTH }, (_, index) => index + 1);

interface DayOfMonthGridProps {
  selectedDay: number;
  onSelectDay: (day: number) => void;
}

const DayOfMonthGrid = ({ selectedDay, onSelectDay }: DayOfMonthGridProps) => {
  const theme = useTheme();
  const gridRef = useRef<HTMLDivElement>(null);
  const forward = theme.direction === 'rtl' ? -1 : 1;

  const dayOffsets: Record<string, number> = {
    ArrowRight: forward,
    ArrowLeft: -forward,
    ArrowDown: DAYS_IN_WEEK,
    ArrowUp: -DAYS_IN_WEEK,
  };

  const moveFocus = (event: KeyboardEvent, day: number) => {
    const offset = dayOffsets[event.key];

    if (offset === undefined) {
      return;
    }

    event.preventDefault();
    gridRef.current?.querySelector<HTMLElement>(`[data-day="${day + offset}"]`)?.focus();
  };

  return (
    <Box ref={gridRef} sx={getDayGridStyle()}>
      {DAYS.map(day => {
        const isSelected = day === selectedDay;

        return (
          <ButtonBase
            key={day}
            data-day={day}
            autoFocus={isSelected}
            aria-pressed={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onSelectDay(day)}
            onKeyDown={event => moveFocus(event, day)}
            sx={getDayCellStyle(isSelected)}
          >
            {day}
          </ButtonBase>
        );
      })}
    </Box>
  );
};

export default DayOfMonthGrid;
