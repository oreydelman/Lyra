import { Column } from '@oreydelman/myui/layout';

import GhostSectionHeader from '@/pages/Transactions/TransactionsPreview/GhostSectionHeader';
import GhostTransactionCard from '@/pages/Transactions/TransactionsPreview/GhostTransactionCard';
import {
  getDayCardStyle,
  getDayHeaderStyle,
} from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/styles';
import type { GhostContributionDto } from '@/types/Goal';

interface GhostCardsGroupProps {
  ghosts: GhostContributionDto[];
  onLogContribution: (ghost: GhostContributionDto) => void;
  onOpenDialog: (ghost: GhostContributionDto) => void;
}

const GhostCardsGroup = ({ ghosts, onLogContribution, onOpenDialog }: GhostCardsGroupProps) => {
  if (ghosts.length === 0) {
    return null;
  }

  return (
    <Column sx={{ flexShrink: 0 }}>
      <Column sx={getDayHeaderStyle()}>
        <GhostSectionHeader ghosts={ghosts} isShort />
      </Column>
      <Column sx={getDayCardStyle()}>
        {ghosts.map(ghost => (
          <GhostTransactionCard
            key={`ghost-${ghost.goalId}`}
            ghost={ghost}
            onLogContribution={onLogContribution}
            onOpenDialog={onOpenDialog}
          />
        ))}
      </Column>
    </Column>
  );
};

export default GhostCardsGroup;
