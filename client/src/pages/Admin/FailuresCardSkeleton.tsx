import { Card, Skeleton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import { getFailuresToggleStyle } from './styles';

const FailuresCardSkeleton = () => (
  <Card aria-busy>
    <Row alignItems="center" sx={getFailuresToggleStyle()}>
      <Skeleton variant="circular" width={20} height={20} />
      <Skeleton width={140} height={22} />
    </Row>
  </Card>
);

export default FailuresCardSkeleton;
