import { Button } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import type { ActionMenuItem } from '@oreydelman/myui/ui';
import { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import RowActionsMenu from '@/pages/Transactions/TransactionsPreview/RowActionsMenu';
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

  return <RowActionsMenu items={menuItems} />;
};

export default TransactionRowActions;
