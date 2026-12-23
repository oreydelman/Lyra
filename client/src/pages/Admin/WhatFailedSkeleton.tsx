import { Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

const WhatFailedSkeleton = () => (
  <Column spacing={2}>
    {Array.from({ length: 3 }).map((_, group) => (
      <Column key={group} spacing={0.75}>
        <Skeleton width={140} height={20} />
        <Skeleton variant="rectangular" height={18} />
        <Skeleton variant="rectangular" height={18} />
      </Column>
    ))}
  </Column>
);

export default WhatFailedSkeleton;
