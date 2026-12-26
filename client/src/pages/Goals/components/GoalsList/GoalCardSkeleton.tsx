import { Skeleton } from '@mui/material';

import CategoryIconFrameSkeleton from '@/components/features/categories/CategoryIconFrameSkeleton';
import GoalCardLayout from '@/pages/Goals/components/GoalsList/GoalCardLayout';
import {
  GOAL_BAR_SIZE,
  GOAL_IMPORTANCE_CHIP_STYLE,
} from '@/pages/Goals/components/GoalsList/styles';

const GoalCardSkeleton = () => (
  <GoalCardLayout
    icon={<CategoryIconFrameSkeleton />}
    name={<Skeleton width={96} />}
    importance={
      <Skeleton
        variant="rounded"
        width={48}
        height={GOAL_IMPORTANCE_CHIP_STYLE.height}
        sx={{ borderRadius: '8px' }}
      />
    }
    currentAmount={<Skeleton width={80} />}
    targetAmount={<Skeleton width={64} />}
    progressBar={<Skeleton variant="rectangular" sx={GOAL_BAR_SIZE} />}
    percent={<Skeleton width={24} />}
    status={<Skeleton width="70%" />}
    targetDate={<Skeleton width={112} />}
  />
);

export default GoalCardSkeleton;
