import { Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';


const StorageUsageSkeleton = () => (
  <Column spacing={0.75} py={1.5} px={2}>
    <Skeleton width={120} />
    <Skeleton height={4} />
    <Skeleton width={160} />
  </Column>
);

export default StorageUsageSkeleton;
