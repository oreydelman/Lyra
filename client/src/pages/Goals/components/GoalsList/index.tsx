import { Box } from '@mui/material';

import GoalCard from '@/pages/Goals/components/GoalsList/GoalCard';
import { getGoalsGridStyle } from '@/pages/Goals/components/GoalsList/styles';
import type { GoalListItemDto } from '@/types/Goal';

interface GoalsListProps {
  goals: GoalListItemDto[];
}

const GoalsList = ({ goals }: GoalsListProps) => (
  <Box sx={getGoalsGridStyle()}>
    {goals.map(goal => (
      <GoalCard key={goal._id} goal={goal} />
    ))}
  </Box>
);

export default GoalsList;
