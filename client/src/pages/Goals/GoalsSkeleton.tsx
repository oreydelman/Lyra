import { Box } from '@mui/material';

import GoalCardSkeleton from '@/pages/Goals/components/GoalsList/GoalCardSkeleton';
import { getGoalsGridStyle } from '@/pages/Goals/components/GoalsList/styles';

const CARD_COUNT = 3;

const GoalsSkeleton = () => (
  <Box sx={getGoalsGridStyle()}>
    {Array.from({ length: CARD_COUNT }, (_, index) => (
      <GoalCardSkeleton key={index} />
    ))}
  </Box>
);

export default GoalsSkeleton;
