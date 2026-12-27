import { Skeleton } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import SkeletonText from '@/components/shared/ui/SkeletonText';

import { SIGNUP_DAY_COUNT } from './signupDays';
import { getSignupsRowStyle, SIGNUP_CHART_HEIGHT } from './styles';

const SignupsChartSkeleton = () => (
  <Column spacing={1} sx={{ flex: 1, minWidth: 0 }}>
    <Row alignItems="flex-end" sx={[getSignupsRowStyle(), { height: SIGNUP_CHART_HEIGHT, pb: 3 }]}>
      {Array.from({ length: SIGNUP_DAY_COUNT }, (_, index) => (
        <Skeleton key={index} variant="rounded" height={20} sx={{ flex: 1, borderRadius: '4px' }} />
      ))}
    </Row>
    <SkeletonText variant="body2" width={160} />
  </Column>
);

export default SignupsChartSkeleton;
