import { Skeleton } from '@mui/material';
import { CardGridSkeleton } from '@oreydelman/myui/ui';

const PaymentMethodsSkeleton = () => (
  <>
    <Skeleton variant="text" width={80} />
    <CardGridSkeleton count={6} cardHeight={64} columns={{ xs: 1, md: 3 }} />
  </>
);

export default PaymentMethodsSkeleton;
