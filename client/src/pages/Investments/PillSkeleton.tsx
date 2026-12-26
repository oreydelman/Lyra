import { Skeleton } from '@mui/material';

import { PILL_TEXT_STYLE } from '@/pages/Investments/styles';

// Text of the pill's size inside its padding, so it's exactly as tall as the real pill.
const PillSkeleton = ({ width }: { width: number }) => (
  <Skeleton variant="rounded" width={width} sx={{ borderRadius: '8px', py: 0.5 }}>
    <span style={{ ...PILL_TEXT_STYLE, display: 'block', lineHeight: 1.5 }}>&nbsp;</span>
  </Skeleton>
);

export default PillSkeleton;
