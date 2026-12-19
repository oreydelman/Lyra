import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { IconButton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';


interface EditAndDeleteButtonsProps {
  onEdit?: () => void;
  onDelete?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  isEditDisabled?: boolean;
  isDeleteDisabled?: boolean;
  requireConfirmation?: boolean;
  entityType?: string;
  entityName?: string;
  confirmationMessage?: string;
  disabledReason?: string;
}

const EditAndDeleteButtons = ({
  onEdit,
  onDelete,
  isEditDisabled = false,
  isDeleteDisabled = false,
  entityType = 'item',
}: EditAndDeleteButtonsProps) => (
  <>
    <Row>
      {onEdit && (
        <IconButton
          onClick={onEdit}
          size="medium"
          disabled={isEditDisabled}
          aria-label={`Edit ${entityType}`}
        >
          <EditIcon fontSize="small" />
        </IconButton>
      )}
      <IconButton
        onClick={onDelete}
        size="medium"
        color="error"
        disabled={isDeleteDisabled}
        aria-label={`Delete ${entityType}`}
      >
        <DeleteIcon fontSize="small" />
      </IconButton>
    </Row>
    {/*{requireConfirmation && (*/}
    {/*  <DeletionConfirmationDialog*/}
    {/*    isOpen={confirmOpen}*/}
    {/*    closeDialog={() => setConfirmOpen(false)}*/}
    {/*    onConfirm={() => onConfirmDelete?.()}*/}
    {/*    entityType={entityType}*/}
    {/*    entityName={entityName}*/}
    {/*    message={confirmationMessage}*/}
    {/*    disabledReason={disabledReason}*/}
    {/*  />*/}
    {/*)}*/}
  </>
);

export default EditAndDeleteButtons;
