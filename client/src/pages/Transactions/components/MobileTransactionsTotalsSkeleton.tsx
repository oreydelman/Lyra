import { Divider, Paper, Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';


const TotalCellSkeleton = () => (
  <Column flex={1} sx={{ px: 1.5 }}>
    <Skeleton variant="text" width={48} sx={{ fontSize: '0.75rem', lineHeight: 1.2 }} />
    <Skeleton variant="text" width={88} sx={{ fontSize: '1rem', lineHeight: 1.3 }} />
  </Column>
);

const MobileTransactionsTotalsSkeleton = () => (
  <Paper elevation={0} sx={{ display: 'flex', flexShrink: 0, py: 0.75, borderRadius: '12px' }}>
    <TotalCellSkeleton />
    <Divider orientation="vertical" flexItem />
    <TotalCellSkeleton />
  </Paper>
);

export default MobileTransactionsTotalsSkeleton;
