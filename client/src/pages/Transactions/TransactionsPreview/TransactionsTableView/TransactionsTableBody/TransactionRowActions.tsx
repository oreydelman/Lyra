import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import { Button, IconButton } from '@mui/material';
import { ActionMenu, type ActionMenuItem } from '@oreydelman/myui/ui';
import { MouseEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import Row from '@/components/shared/layout/containers/Row';
import { useLinkedGoal } from '@/pages/Transactions/useLinkedGoal';
import { ExpandedTransactionDto } from '@/types/Transaction';

interface TransactionRowActionsProps {
  transaction: ExpandedTransactionDto;
  isPendingDelete: boolean;
  canUndoDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onUndoDelete: () => void;
}

const stopRowClick = (event: MouseEvent) => event.stopPropagation();

const TransactionRowActions = ({
  transaction,
  isPendingDelete,
  canUndoDelete,
  onEdit,
  onDelete,
  onUndoDelete,
}: TransactionRowActionsProps) => {
  const { t } = useTranslation('transactions');
  const { t: tGoals } = useTranslation('goals');
  const navigate = useNavigate();
  const linkedGoal = useLinkedGoal(transaction);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const openActionsMenu = (event: MouseEvent<HTMLElement>) => setMenuAnchor(event.currentTarget);
  const closeActionsMenu = () => setMenuAnchor(null);

  const menuItems: ActionMenuItem[] = [
    { label: t('rowActions.edit'), onClick: onEdit },
    ...(linkedGoal
      ? [
          {
            label: tGoals('ghosts.actions.openGoal'),
            onClick: () => navigate(`/goals/${linkedGoal._id}`),
          },
        ]
      : []),
    { label: t('rowActions.delete'), onClick: onDelete, color: 'error' },
  ];

  if (isPendingDelete) {
    return (
      <Row alignItems="center" justifyContent="flex-end" onClick={stopRowClick}>
        {canUndoDelete && (
          <Button size="small" className="undo-on-hover" onClick={onUndoDelete}>
            {t('common:buttons.undo')}
          </Button>
        )}
      </Row>
    );
  }

  return (
    // The menu is portalled but its clicks still bubble here, so the row never opens by accident.
    <Row alignItems="center" justifyContent="flex-end" onClick={stopRowClick}>
      <IconButton onClick={openActionsMenu} aria-label={t('rowActions.more')}>
        <MoreHorizIcon fontSize="small" />
      </IconButton>
      <ActionMenu
        anchorEl={menuAnchor}
        open={!!menuAnchor}
        onClose={closeActionsMenu}
        items={menuItems}
      />
    </Row>
  );
};

export default TransactionRowActions;
