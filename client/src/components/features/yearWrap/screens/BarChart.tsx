import { Box, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import type { NoteInk } from '@/components/features/yearWrap/inks';
import { getBarStyle, getBarTrackStyle } from '@/components/features/yearWrap/styles';

export interface Bar {
  id: string;
  label: string;
  value: number;
  isHighlighted: boolean;
}

interface BarChartProps {
  bars: Bar[];
  ink: NoteInk;
}

// Lyra-only: MyUI has no charts. Hidden from screen readers because the sentence beside it says it.
const BarChart = ({ bars, ink }: BarChartProps) => {
  const largest = Math.max(...bars.map(bar => bar.value));

  return (
    <Row spacing={0.75} alignItems="flex-end" aria-hidden>
      {bars.map(({ id, label, value, isHighlighted }) => (
        <Column key={id} alignItems="center" spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
          <Column justifyContent="flex-end" sx={getBarTrackStyle()}>
            <Box sx={getBarStyle(ink, value / largest, isHighlighted)} />
          </Column>
          <Typography variant="caption" fontWeight={isHighlighted ? 800 : 500}>
            {label}
          </Typography>
        </Column>
      ))}
    </Row>
  );
};

export default BarChart;
