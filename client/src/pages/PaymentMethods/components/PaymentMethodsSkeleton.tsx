import { Skeleton } from '@mui/material';
import { CardGridSkeleton } from '@oreydelman/myui/ui';

const PaymentMethodsSkeleton = () => (
  <>
    <Skeleton variant="text" width={80} />
    <CardGridSkeleton count={6} cardHeight={80} columns={{ xs: 1, sm: 2, lg: 3 }} />
  </>
);

export default PaymentMethodsSkeleton;
