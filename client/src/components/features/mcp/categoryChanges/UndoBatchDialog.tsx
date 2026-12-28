import { type BaseDialogProps, ConfirmDialog } from '@oreydelman/myui/dialogs';
import { useTranslation } from 'react-i18next';

import { useUndoMcpCategoryBatch } from '@/hooks/entities/useMcpCategoryBatches';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { McpCategoryBatch } from '@/types/McpCategoryBatch';

interface UndoBatchDialogProps extends BaseDialogProps {
  batch: McpCategoryBatch;
  showUndone: (undone: McpCategoryBatch) => void;
}

const UndoBatchDialog = ({ isOpen, closeDialog, batch, showUndone }: UndoBatchDialogProps) => {
  const { t } = useTranslation('mcp');
  const { alertError } = useSnackbar();
  const undo = useUndoMcpCategoryBatch();

  const undoBatch = () =>
    undo.mutateAsync(
      { batchId: batch.id },
      {
        onSuccess: ({ data }) => showUndone(data),
        onError: () => alertError(t('categoryChanges.undoDialog.error')),
      }
    );

  return (
    <ConfirmDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={t('categoryChanges.undoDialog.title')}
      description={t('categoryChanges.undoDialog.body', { count: batch.changes.length })}
      confirmLabel={t('categoryChanges.undo')}
      cancelLabel={t('categoryChanges.undoDialog.cancel')}
      confirmColor="primary"
      onConfirm={undoBatch}
      isPending={undo.isPending}
    />
  );
};

export default UndoBatchDialog;
