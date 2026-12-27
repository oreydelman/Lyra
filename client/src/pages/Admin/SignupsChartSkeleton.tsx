import { Skeleton } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import SkeletonText from '@/components/shared/ui/SkeletonText';

import SignupDayLayout from './SignupDayLayout';
import SignupsChartLayout from './SignupsChartLayout';
import { getSignupBarShape, getSignupDayStyle, getSignupDetailStyle } from './styles';
import { useSignupWindowSize } from './useSignupWindowSize';

const DAY_NAME_WIDTH = 32;
const DATE_WIDTH = 28;
const BAR_SHARE = 0.4;

const SignupsChartSkeleton = () => {
  const dayCount = useSignupWindowSize();

  return (
    <SignupsChartLayout
      range={<Skeleton width={112} />}
      days={Array.from({ length: dayCount }, (_, index) => (
        <Column key={index} sx={getSignupDayStyle()}>
          <SignupDayLayout
            bar={<Skeleton variant="rectangular" sx={getSignupBarShape(BAR_SHARE)} />}
            name={<Skeleton width={DAY_NAME_WIDTH} />}
            date={<Skeleton width={DATE_WIDTH} />}
          />
        </Column>
      ))}
      detail={
        <Row sx={getSignupDetailStyle()}>
          <SkeletonText width={176} sx={{ fontSize: 15 }} />
          <SkeletonText width={72} sx={{ fontSize: 15 }} />
        </Row>
      }
    />
  );
};

export default SignupsChartSkeleton;
