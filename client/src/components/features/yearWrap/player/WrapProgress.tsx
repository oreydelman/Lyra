import { Box } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import type { NoteInk } from '@/components/features/yearWrap/inks';
import { getProgressSegmentStyle } from '@/components/features/yearWrap/styles';

interface WrapProgressProps {
  stepIndex: number;
  stepCount: number;
  ink: NoteInk;
}

const WrapProgress = ({ stepIndex, stepCount, ink }: WrapProgressProps) => (
  <Row spacing={0.5} aria-hidden>
    {Array.from({ length: stepCount }, (_, index) => (
      <Box key={index} sx={getProgressSegmentStyle(ink, index <= stepIndex)} />
    ))}
  </Row>
);

export default WrapProgress;
