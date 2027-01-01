import type { GhostContributionDto } from '@/types/Goal';

// Goals are shown in whole shekels everywhere.
export const getAmountToSetAside = ({ remainingAmount }: GhostContributionDto) =>
  Math.round(remainingAmount);
