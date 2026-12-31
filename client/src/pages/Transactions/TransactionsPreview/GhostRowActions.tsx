import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import RowActionsMenu, {
  type RowActionsMenuProps,
} from '@/pages/Transactions/TransactionsPreview/RowActionsMenu';
import type { GhostContributionDto } from '@/types/Goal';

interface GhostRowActionsProps extends Pick<RowActionsMenuProps, 'edge'> {
  ghost: GhostContributionDto;
  onLogContribution: (ghost: GhostContributionDto) => void;
}

const GhostRowActions = ({ ghost, onLogContribution, edge }: GhostRowActionsProps) => {
  const { t } = useTranslation('goals');
  const navigate = useNavigate();

  return (
    <RowActionsMenu
      edge={edge}
      items={[
        { label: t('ghosts.actions.logContribution'), onClick: () => onLogContribution(ghost) },
        {
          label: t('ghosts.actions.openGoal'),
          onClick: () => navigate(`/goals/${ghost.goalId}`),
        },
      ]}
    />
  );
};

export default GhostRowActions;
