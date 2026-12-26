import { Skeleton } from '@mui/material';

import SkeletonText from '@/components/shared/ui/SkeletonText';
import RetrospectiveLayout, {
  NET_TEXT,
} from '@/pages/Overview/MonthlyFinancialOverview/RetrospectiveOverview/RetrospectiveLayout';

const AMOUNT_WIDTH = 72;

const RetrospectiveSkeleton = () => (
  <RetrospectiveLayout
    net={<SkeletonText {...NET_TEXT} sample="₪10,000" />}
    subtitle={<Skeleton width="60%" />}
    income={<Skeleton width={AMOUNT_WIDTH} />}
    expenses={<Skeleton width={AMOUNT_WIDTH} />}
  />
);

export default RetrospectiveSkeleton;
