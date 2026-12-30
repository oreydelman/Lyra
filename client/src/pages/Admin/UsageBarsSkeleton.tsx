import { Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

const ROW_COUNT = 8;

const UsageBarsSkeleton = () => (
  <Column spacing={1.5} aria-busy>
    {Array.from({ length: ROW_COUNT }, (_, index) => (
      <Skeleton key={index} height={20} />
    ))}
  </Column>
);

export default UsageBarsSkeleton;
