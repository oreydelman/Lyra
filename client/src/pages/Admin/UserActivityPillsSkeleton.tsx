import { Skeleton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import { getUserPillStyle } from './userPillStyle';

const SKELETON_PILL_WIDTHS = [104, 120, 92];

const UserActivityPillsSkeleton = () => (
  <Row sx={{ flexWrap: 'wrap', gap: 1 }}>
    {SKELETON_PILL_WIDTHS.map(width => (
      <Skeleton
        key={width}
        variant="rounded"
        width={width}
        sx={{ ...getUserPillStyle(), px: 0 }}
      />
    ))}
  </Row>
);

export default UserActivityPillsSkeleton;
