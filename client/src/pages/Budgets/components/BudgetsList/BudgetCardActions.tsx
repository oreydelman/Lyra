import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import { IconButton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

interface BudgetCardActionsProps {
  onEdit?: (event: MouseEvent) => void;
  onDelete?: (event: MouseEvent) => void;
}

const BudgetCardActions = ({ onEdit, onDelete }: BudgetCardActionsProps) => {
  const { t } = useTranslation('budgets');

  return (
    <Row spacing={0.5}>
      <IconButton size="small" onClick={onEdit} disabled={!onEdit} title={t('editBudget')}>
        <EditIcon fontSize="small" />
      </IconButton>
      <IconButton
        size="small"
        onClick={onDelete}
        disabled={!onDelete}
        title={t('deleteBudget')}
        color="error"
      >
        <DeleteOutlineIcon fontSize="small" />
      </IconButton>
    </Row>
  );
};

export default BudgetCardActions;
