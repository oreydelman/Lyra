import { Button } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { MouseEvent } from 'react';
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

  const logContribution = (event: MouseEvent) => {
    // The row behind the button opens the form.
    event.stopPropagation();
    onLogContribution(ghost);
  };

  return (
    <Row alignItems="center" justifyContent="flex-end" spacing={1} flexShrink={0}>
      <Button variant="outlined" size="small" onClick={logContribution}>
        {t('ghosts.actions.logContribution')}
      </Button>
      <RowActionsMenu
        edge={edge}
        items={[
          {
            label: t('ghosts.actions.openGoal'),
            onClick: () => navigate(`/goals/${ghost.goalId}`),
          },
        ]}
      />
    </Row>
  );
};

export default GhostRowActions;
