import { Skeleton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import {
  CATEGORY_ICON_FRAME,
  CategoryIconFrameSize,
} from '@/components/features/categories/CategoryIconFrame';

interface CategoryIconFrameSkeletonProps {
  size?: CategoryIconFrameSize;
  // Centers the frame in a wider column of icons.
  slotWidth?: number;
}

const CategoryIconFrameSkeleton = ({
  size = 'medium',
  slotWidth,
}: CategoryIconFrameSkeletonProps) => {
  const { frame, radius } = CATEGORY_ICON_FRAME[size];

  return (
    <Row justifyContent="center" width={slotWidth ?? frame} flexShrink={0}>
      <Skeleton variant="rectangular" width={frame} height={frame} sx={{ borderRadius: radius }} />
    </Row>
  );
};

export default CategoryIconFrameSkeleton;
