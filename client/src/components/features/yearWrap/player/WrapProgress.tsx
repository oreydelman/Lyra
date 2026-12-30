import { Box } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import { getProgressSegmentStyle } from '@/components/features/yearWrap/styles';

interface WrapProgressProps {
  stepIndex: number;
  stepCount: number;
}

const WrapProgress = ({ stepIndex, stepCount }: WrapProgressProps) => (
  <Row spacing={0.5} aria-hidden>
    {Array.from({ length: stepCount }, (_, index) => (
      <Box key={index} sx={getProgressSegmentStyle(index <= stepIndex)} />
    ))}
  </Row>
);

export default WrapProgress;
