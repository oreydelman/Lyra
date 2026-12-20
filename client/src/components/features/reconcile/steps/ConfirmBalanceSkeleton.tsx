import { DialogContent, Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';


const ConfirmBalanceSkeleton = () => (
  <DialogContent>
    <Column spacing={2} alignItems="center">
      <Skeleton width="50%" />
      <Skeleton width="70%" height={64} />
      <Skeleton width="80%" />
      <Skeleton variant="rounded" width="100%" height={72} />
    </Column>
  </DialogContent>
);

export default ConfirmBalanceSkeleton;
